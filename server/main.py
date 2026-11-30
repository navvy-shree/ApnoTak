"""
Pehchaan backend: Wispr Flow speech-to-text proxy.

The browser records audio, converts it to 16 kHz WAV and sends it here.
This server adds the secret Wispr Flow API key and forwards it to Wispr,
so the key never reaches the browser.

Run with Docker (from the project root):  docker compose up
Run locally:
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Settings come from environment variables (see the root .env.example).
The server starts fine without a key; transcription then answers "key not set".
"""

import os
from pathlib import Path

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

# Root .env (shared with the frontend), then any server/.env. Both are optional.
load_dotenv(Path(__file__).resolve().parent.parent / ".env")
load_dotenv()


def _real_key(value: str) -> str:
    """Treat empty or placeholder values (as in .env.example) as 'not set'."""
    v = value.strip()
    if not v or v.lower().startswith("your") or "placeholder" in v.lower():
        return ""
    return v


WISPR_API_KEY = _real_key(os.getenv("WISPR_API_KEY", ""))
WISPR_URL = os.getenv("WISPR_URL", "https://platform-api.wisprflow.ai/api/v1/dash/api")
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173").split(",")
    if o.strip()
]

# 25 MB limit from Wispr, base64 adds ~33%
MAX_AUDIO_B64_CHARS = 25 * 1024 * 1024 * 4 // 3

app = FastAPI(title="Pehchaan API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST", "GET"],
    allow_headers=["Content-Type"],
)


class TranscribeRequest(BaseModel):
    audio: str = Field(..., description="Base64-encoded 16 kHz mono WAV")
    language: list[str] = Field(default_factory=list, description="ISO 639-1 codes, e.g. ['kn'] or ['kn', 'en']")
    dictionary: list[str] = Field(default_factory=list, description="Place names and other uncommon words")


class TranscribeResponse(BaseModel):
    text: str
    detected_language: str | None = None


@app.get("/api/health")
def health():
    return {
        "ok": True,
        "wispr_key_set": bool(WISPR_API_KEY),
        "wispr": "ready" if WISPR_API_KEY else "key not set",
    }


@app.post("/api/transcribe", response_model=TranscribeResponse)
async def transcribe(req: TranscribeRequest):
    if not WISPR_API_KEY:
        raise HTTPException(503, "Wispr Flow key not set. Add WISPR_API_KEY to .env and restart.")
    if not req.audio:
        raise HTTPException(400, "No audio received")
    if len(req.audio) > MAX_AUDIO_B64_CHARS:
        raise HTTPException(413, "Recording is too long (max 25 MB / 6 minutes)")

    body = {
        "audio": req.audio,
        "context": {
            "app": {"name": "Pehchaan", "type": "other"},
            "dictionary_context": req.dictionary[:200],
        },
    }
    # One code forces that language; several let Wispr choose; none = auto-detect.
    if req.language:
        body["language"] = req.language

    try:
        async with httpx.AsyncClient(timeout=60) as client:
            r = await client.post(
                WISPR_URL,
                json=body,
                headers={"Authorization": f"Bearer {WISPR_API_KEY}", "Content-Type": "application/json"},
            )
    except httpx.HTTPError as e:
        raise HTTPException(502, f"Could not reach Wispr Flow: {e}") from e

    if r.status_code != 200:
        # Pass Wispr's message through so it's visible in the UI while debugging
        raise HTTPException(r.status_code, f"Wispr Flow error: {r.text[:300]}")

    data = r.json()
    return TranscribeResponse(text=data.get("text", ""), detected_language=data.get("detected_language"))
