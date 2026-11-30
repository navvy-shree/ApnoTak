"""
Pehchaan backend: Wispr Flow speech-to-text proxy.

The browser records audio, converts it to 16 kHz WAV and sends it here.
This server adds the secret Wispr Flow API key and forwards it to Wispr,
so the key never reaches the browser.

Run:
    pip install -r requirements.txt
    cp .env.example .env        # then put your WISPR_API_KEY in .env
    uvicorn main:app --reload --port 8000
"""

import os

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

load_dotenv()

WISPR_API_KEY = os.getenv("WISPR_API_KEY", "")
WISPR_URL = os.getenv("WISPR_URL", "https://platform-api.wisprflow.ai/api/v1/dash/api")
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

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
    return {"ok": True, "wispr_key_set": bool(WISPR_API_KEY)}


@app.post("/api/transcribe", response_model=TranscribeResponse)
async def transcribe(req: TranscribeRequest):
    if not WISPR_API_KEY:
        raise HTTPException(500, "WISPR_API_KEY is not set on the server")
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
