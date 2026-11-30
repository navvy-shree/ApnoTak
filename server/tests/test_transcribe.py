import base64
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import main


# Minimal RIFF/WAVE payload used only as a mocked provider input.
WAV_BYTES = b"RIFF\x24\x00\x00\x00WAVEfmt " + b"\x10\x00\x00\x00\x01\x00\x01\x00\x80\x3e\x00\x00\x00\x7d\x00\x00\x02\x00\x10\x00data\x00\x00\x00\x00"
WAV_BASE64 = base64.b64encode(WAV_BYTES).decode("ascii")


class FakeResponse:
    def __init__(self, status_code=200, body=None, json_error=None):
        self.status_code = status_code
        self.body = body
        self.json_error = json_error

    def json(self):
        if self.json_error:
            raise self.json_error
        return self.body


class TranscribeTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        self.key_patch = patch.object(main, "GROQ_API_KEY", "test-groq-key")
        self.key_patch.start()
        self.addCleanup(self.key_patch.stop)

    @staticmethod
    def request(language):
        return {"audio": WAV_BASE64, "language": [language], "dictionary": ["Mysuru"]}

    def mock_provider(self, response=None, error=None):
        class FakeAsyncClient:
            calls = []

            def __init__(self, *args, **kwargs):
                self.timeout = kwargs.get("timeout")

            async def __aenter__(self):
                return self

            async def __aexit__(self, *args):
                return None

            async def post(self, url, **kwargs):
                self.calls.append((url, kwargs))
                if error is not None:
                    raise error
                return response

        patcher = patch.object(main.httpx, "AsyncClient", FakeAsyncClient)
        patcher.start()
        self.addCleanup(patcher.stop)
        return FakeAsyncClient

    def test_transcribes_audio_and_makes_one_groq_request(self):
        fake = self.mock_provider(response=FakeResponse(body={"text": "Mysuru near the temple", "language": "en"}))
        response = self.client.post("/api/transcribe", json=self.request("en"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"text": "Mysuru near the temple", "detected_language": "en"})
        self.assertEqual(len(fake.calls), 1)
        url, request_kwargs = fake.calls[0]
        self.assertEqual(url, "https://api.groq.com/openai/v1/audio/transcriptions")
        self.assertEqual(request_kwargs["data"], {"model": "whisper-large-v3", "response_format": "json", "language": "en"})
        self.assertEqual(request_kwargs["headers"]["Authorization"], "Bearer test-groq-key")
        self.assertEqual(request_kwargs["files"]["file"][0], "answer.wav")
        self.assertEqual(request_kwargs["files"]["file"][1], WAV_BYTES)

    def test_hindi_transcription_passes_hindi_language_code(self):
        fake = self.mock_provider(response=FakeResponse(body={"text": "मेरा नाम राम है"}))
        response = self.client.post("/api/transcribe", json=self.request("hi"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["text"], "मेरा नाम राम है")
        self.assertEqual(fake.calls[0][1]["data"]["language"], "hi")

    def test_kannada_transcription_passes_kannada_language_code(self):
        fake = self.mock_provider(response=FakeResponse(body={"text": "ನನ್ನ ಮನೆ ಮೈಸೂರಿನಲ್ಲಿ ಇತ್ತು"}))
        response = self.client.post("/api/transcribe", json=self.request("kn"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["text"], "ನನ್ನ ಮನೆ ಮೈಸೂರಿನಲ್ಲಿ ಇತ್ತು")
        self.assertEqual(fake.calls[0][1]["data"]["language"], "kn")

    def test_missing_api_key_returns_503_without_provider_request(self):
        self.key_patch.stop()
        with patch.object(main, "GROQ_API_KEY", ""):
            fake = self.mock_provider()
            response = self.client.post("/api/transcribe", json=self.request("kn"))

        self.assertEqual(response.status_code, 503)
        self.assertEqual(fake.calls, [])

    def test_invalid_base64_returns_400(self):
        fake = self.mock_provider()
        response = self.client.post("/api/transcribe", json={"audio": "not-base64!", "language": ["kn"]})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(fake.calls, [])

    def test_unsupported_audio_format_returns_415(self):
        fake = self.mock_provider()
        response = self.client.post(
            "/api/transcribe",
            json={"audio": base64.b64encode(b"not a wave recording").decode("ascii"), "language": ["kn"]},
        )

        self.assertEqual(response.status_code, 415)
        self.assertEqual(fake.calls, [])

    def test_groq_authentication_failure_is_safe(self):
        self.mock_provider(response=FakeResponse(status_code=401))
        response = self.client.post("/api/transcribe", json=self.request("kn"))

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["detail"], "Groq authentication failed. Check GROQ_API_KEY.")
        self.assertNotIn("test-groq-key", response.text)

    def test_rate_limit_returns_429(self):
        self.mock_provider(response=FakeResponse(status_code=429))
        response = self.client.post("/api/transcribe", json=self.request("kn"))

        self.assertEqual(response.status_code, 429)
        self.assertIn("rate limit", response.json()["detail"].lower())

    def test_timeout_returns_safe_504(self):
        self.mock_provider(error=httpx.TimeoutException("private provider details"))
        response = self.client.post("/api/transcribe", json=self.request("kn"))

        self.assertEqual(response.status_code, 504)
        self.assertNotIn("private provider details", response.text)
        self.assertNotIn("test-groq-key", response.text)

    def test_malformed_provider_response_returns_safe_502(self):
        for invalid_response in (
            FakeResponse(body={}),
            FakeResponse(json_error=ValueError("invalid JSON")),
            FakeResponse(body={"text": 42}),
        ):
            with self.subTest(invalid_response=invalid_response):
                self.mock_provider(response=invalid_response)
                response = self.client.post("/api/transcribe", json=self.request("kn"))
                self.assertEqual(response.status_code, 502)
                self.assertEqual(response.json()["detail"], "Groq returned an invalid transcription response.")
                self.assertNotIn("test-groq-key", response.text)


if __name__ == "__main__":
    unittest.main()
