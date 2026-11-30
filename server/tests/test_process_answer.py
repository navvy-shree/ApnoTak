import json
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
import httpx

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import main


REQUEST = {
    "caseId": "UP-0427",
    "interviewId": "t1",
    "questionId": "home",
    "text": "ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು",
    "language": "kn",
    "region": "old-mysuru",
    "confidence": None,
}
VALID_RESULT = {
    "translation": "Mandya… the house was near the temple",
    "clues": [
        {"type": "Place", "value": "Mandya"},
        {"type": "Landmark", "value": "Temple"},
    ],
}


class FakeResponse:
    def __init__(self, status_code=200, body=None):
        self.status_code = status_code
        self.body = body or {}

    def json(self):
        return self.body


class ProcessAnswerTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(main.app)
        self.key_patch = patch.object(main, "GROQ_API_KEY", "test-groq-key")
        self.key_patch.start()
        self.addCleanup(self.key_patch.stop)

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

    @staticmethod
    def provider_response(result=VALID_RESULT):
        content = json.dumps(result, ensure_ascii=False)
        return FakeResponse(
            body={"choices": [{"message": {"content": content}}]}
        )

    def test_missing_api_key_returns_503_without_calling_groq(self):
        self.key_patch.stop()
        with patch.object(main, "GROQ_API_KEY", ""):
            fake = self.mock_provider()
            response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 503)
        self.assertEqual(fake.calls, [])

    def test_translates_extracts_clues_and_calls_groq_once(self):
        fake = self.mock_provider(response=self.provider_response())
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["original"], REQUEST["text"])
        self.assertEqual(data["translation"], VALID_RESULT["translation"])
        self.assertFalse(data["translationIsRough"])
        self.assertIsNone(data["confidence"])
        self.assertEqual(data["clues"], VALID_RESULT["clues"])
        self.assertEqual(
            data["understood"],
            "a possible location: Mandya and a landmark: Temple",
        )
        self.assertEqual(len(fake.calls), 1)
        url, request_kwargs = fake.calls[0]
        self.assertEqual(
            url,
            "https://api.groq.com/openai/v1/chat/completions",
        )
        self.assertEqual(request_kwargs["json"]["model"], "llama-3.3-70b-versatile")
        self.assertEqual(request_kwargs["headers"]["Authorization"], "Bearer test-groq-key")

    def test_no_clues_returns_empty_list_and_null_understood(self):
        result = {"translation": "I don't remember", "clues": []}
        fake = self.mock_provider(response=self.provider_response(result))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["clues"], [])
        self.assertIsNone(response.json()["understood"])
        self.assertEqual(len(fake.calls), 1)

    def test_invalid_clue_type_returns_safe_502(self):
        result = {
            "translation": "Mandya",
            "clues": [{"type": "Identity", "value": "unknown person"}],
        }
        self.mock_provider(response=self.provider_response(result))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["detail"], "Groq returned an invalid answer")
        self.assertNotIn("test-groq-key", response.text)

    def test_malformed_model_json_returns_safe_502(self):
        response_body = {"choices": [{"message": {"content": "not valid JSON"}}]}
        self.mock_provider(response=FakeResponse(body=response_body))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(response.json()["detail"], "Groq returned an invalid answer")

    def test_groq_authentication_failure_is_mapped_safely(self):
        self.mock_provider(response=FakeResponse(status_code=401))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(
            response.json()["detail"],
            "Groq authentication failed. Check GROQ_API_KEY.",
        )
        self.assertNotIn("test-groq-key", response.text)

    def test_groq_rate_limit_returns_429(self):
        self.mock_provider(response=FakeResponse(status_code=429))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 429)
        self.assertEqual(
            response.json()["detail"],
            "Groq rate limit reached. Please retry shortly.",
        )

    def test_provider_server_error_returns_safe_502(self):
        self.mock_provider(response=FakeResponse(status_code=503))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 502)
        self.assertEqual(
            response.json()["detail"],
            "Groq service is temporarily unavailable. Please retry.",
        )

    def test_provider_timeout_returns_504_without_internal_details(self):
        self.mock_provider(error=httpx.TimeoutException("private timeout details"))
        response = self.client.post("/api/process-answer", json=REQUEST)

        self.assertEqual(response.status_code, 504)
        self.assertEqual(response.json()["detail"], "Groq request timed out. Please retry.")
        self.assertNotIn("private timeout details", response.text)
        self.assertNotIn("test-groq-key", response.text)


if __name__ == "__main__":
    unittest.main()
