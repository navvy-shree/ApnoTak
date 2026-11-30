# ApnoTak

> Turning a patient's scattered memories into leads home.

**ApnoTak** ("to our own people") is a voice-first web app that helps hospital social workers and nurses collect and connect identity clues from **unidentified patients**. Patients answer simple questions by speaking in Kannada, other languages of Karnataka, or supported Indian languages. Speech-to-text runs through **Groq Whisper** via the FastAPI backend. The app transcribes and translates each answer, pulls out names, places, landmarks and family members, links clues across interviews, flags contradictions and suggests **unverified** leads for staff to check.

Built by team **tech aviv** for the Scaler × Flow **Build for Bharat** voice-first challenge (Healthcare access).

---

## The problem

Some patients arrive in hospital unable to say who they are, because of memory loss, head injury, illness or a language barrier. They may remember only fragments: a village name, a temple near home, a sister's name. Those fragments come out slowly, over several conversations with different staff on different shifts, and they are easy to lose in scattered notes.

## What the app does

1. **Create a case.** Anonymous case ID, preferred language, and recorded permission before anything is captured.
2. **Ask by voice.** Questions are read aloud one at a time in the patient's language.
3. **Capture the answer.** The patient speaks naturally. The browser records audio and sends it to Groq Whisper through the backend. The app shows the original words, an English translation and the selected language, and warns when the audio was too quiet.
4. **Confirm before saving.** *"I understood a possible location: Mandya and a landmark: temple. Is that correct?"* Nothing is saved without a staff member's confirmation. If no clue is found, the app offers a follow-up question instead of guessing.
5. **Connect interviews.** Every clue keeps the patient's exact words, the interview number and the date. Conflicting places are flagged.
6. **Suggest leads.** Clues are compared with a small **fictional** reference list, and each possible area comes with the reasons it matched.

## Languages and accents

Speech-to-text uses Groq's Whisper transcription API. Language selections map to ISO-639-1 hints; regional languages without a direct Whisper code use the closest configured code.

**Karnataka**

| Language | Whisper language hint | Questions shown in |
|---|---|---|
| Kannada (ಕನ್ನಡ) | `kn` | Kannada |
| Kannada + English mix | `kn`, `en` | Kannada |
| Urdu / Dakhini | `ur`, `hi` | Urdu |
| Tulu (ತುಳು) * | `kn` | Kannada |
| Konkani (ಕೊಂಕಣಿ) * | `kn`, `mr` | Kannada |
| Kodava (ಕೊಡವ) * | `kn` | Kannada |
| Beary (ಬ್ಯಾರಿ) * | `ml`, `kn` | Kannada |
| Lambani / Banjara * | `hi`, `kn` | Kannada |

\* These regional languages do not have a direct language hint in the app, so a nearby configured code is used and the UI shows a "closest model" note.

**Other Indian languages**

| Language | Whisper language hint | Questions shown in |
|---|---|---|
| English | `en` | English |
| Hindi | `hi` | Hindi |
| Hinglish | `hi`, `en` | Hindi |
| Bengali | `bn` | Bengali |
| Tamil | `ta` | Tamil |
| Telugu | `te` | Telugu |
| Malayalam | `ml` | Malayalam |
| Marathi | `mr` | Marathi |
| Gujarati | `gu` | Gujarati |
| Punjabi | `pa` | Punjabi |
| Assamese | `as` | Hindi (not translated yet) |
| Sanskrit | `sa` | Hindi |
| Sindhi | `sd` | Hindi (not translated yet) |

The backend sends the first configured ISO-639-1 code as the language hint. Mixed speech may be transcribed in one script. Odia and Nepali are not currently offered in the app.

Staff also pick the patient's **regional accent** when known: Old Mysuru & Bengaluru, North Karnataka, Kalyana-Karnataka, Coastal, Malnad, Kodagu or outside Karnataka. It is saved as an unverified clue, since an accent can itself point towards a region.

**Light and dark mode.** The sun/moon button in the header switches theme, and the orb logo switches between dark glass and a frosted pearl. It starts from the device setting and remembers the choice.

**Background music (optional).** The music-note button plays calm ambient chords generated live in the browser (Web Audio API, no audio files or licences). It is off by default, and fades almost to silence while the mic is recording or a question is read aloud, so it never ends up in a patient's recorded answer.

### Safety rules built into the UI

- Every clue and lead is marked **Unverified**.
- The app **never identifies a patient** and **never contacts relatives**.
- When the evidence is weak, it says **"No reliable lead yet"**.
- The patient's original words are kept behind every suggestion.

---

## Tech stack

| Part | Choice |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Speech-to-text | **Groq Whisper** via the FastAPI backend. No browser speech recognition service is used. |
| Audio | MediaRecorder → 16 kHz mono 16-bit WAV in the browser (`src/lib/wav.ts`) |
| Voice output | Browser `speechSynthesis` (questions read aloud) |
| Clue extraction | Optional GroqCloud API call through the FastAPI backend. An offline mock is included so the frontend works on its own. |
| Storage | `localStorage` in the prototype |

## Getting started

### With Docker (recommended)

```bash
docker compose up --build
```

Open **http://localhost:3000**. The app starts without a `.env` file or API key; typing and demo answers work without provider access.

- To enable audio transcription and live AI translation/clue extraction, put your Groq API key in `GROQ_API_KEY`. Set `VITE_USE_MOCK=false` to use the backend LLM for clue processing, then rebuild with `docker compose up --build`.
- Without a key, the microphone path reports that Groq is not configured; typing and demo answers remain available.
- The API is also exposed at http://localhost:8000 (`/api/health` reports Groq transcription availability).

| Service | What it is | Port |
|---|---|---|
| `web` | React app built with Vite, served by nginx. nginx forwards `/api` to `api`. | 3000 |
| `api` | FastAPI proxy for Groq Whisper and GroqCloud | 8000 |

### Without Docker (for development)

Requires Node.js 20+ and Python 3.10+.

```bash
# terminal 1: backend
cd server
pip install -r requirements.txt
uvicorn main:app --reload --port 8000

# terminal 2: frontend (Vite forwards /api to localhost:8000)
npm install
npm run dev
```

Open http://localhost:5173. Both read the root `.env` if it exists.

Other scripts: `npm run build`, `npm run preview`, `npm run lint`.

Backend tests (from `server/`): `python -m unittest discover -s tests -v`.

### Trying it without a microphone

- **Open demo case** on the home page loads case `UP-0427` (Kannada, Old Mysuru accent) with clues from an earlier interview.
- **Use sample answer (demo)** gives a Kannada answer for the current question.
- **Type instead** lets you enter what the patient said.

Try the first two questions: question 1 creates a contradiction with the earlier "Mysuru" clue and a first lead, and question 2 shows the low-confidence warning.

---

## Environment variables

Every variable is listed with a placeholder in **`.env.example`** (root). All are optional; the defaults below are used when `.env` is missing.

| Variable | Default | Used by | Purpose |
|---|---|---|---|
| `GROQ_API_KEY` | *(empty)* | api | Shared Groq API key for Whisper transcription and translation/clue extraction. Empty returns 503 for provider-backed requests. **Server only.** |
| `GROQ_MODEL` | `llama-3.3-70b-versatile` | api | Groq model used for one-call answer processing |
| `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` | api | Groq OpenAI-compatible API base URL |
| `GROQ_STT_MODEL` | `whisper-large-v3` | api | Groq transcription model |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5173` | api | Frontend URLs allowed to call the API |
| `VITE_USE_MOCK` | `true` | web (build time) | `true` = offline clue extraction; `false` = call `/api/process-answer` |
| `VITE_API_URL` | *(empty)* | web (build time) | Backend URL. Empty = same origin (nginx or Vite forwards `/api`). |

No real keys are committed. `.env` is git-ignored and excluded from Docker builds.

## Backend contract

All calls live in `src/api/client.ts`.

### `POST /api/transcribe` (implemented in `server/main.py`)

```json
{
  "audio": "<base64 16 kHz mono WAV>",
  "language": ["kn"],
  "dictionary": ["Mandya", "ಮಂಡ್ಯ", "Mysuru"]
}
```

The server decodes the WAV and sends it as multipart form data to Groq's `/audio/transcriptions` endpoint with `GROQ_STT_MODEL`, the first language code, and the server-only `GROQ_API_KEY`. It returns:

```json
{ "text": "ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು", "detected_language": "kn" }
```

### `POST /api/process-answer`

```json
{
  "caseId": "UP-0427",
  "interviewId": "abc123",
  "questionId": "home",
  "text": "ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು",
  "language": "kn",
  "region": "old-mysuru",
  "confidence": 0.82
}
```

Response:

```json
{
  "original": "ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು",
  "translation": "Mandya… the house was near the temple",
  "translationIsRough": false,
  "confidence": 0.82,
  "clues": [
    { "type": "Place", "value": "Mandya" },
    { "type": "Landmark", "value": "Temple" }
  ],
  "understood": "a possible location: Mandya and a landmark: temple"
}
```

`language` is one of the app's language ids (see `src/lib/languages.ts`), e.g. `kn`, `kn-en`, `tcy`, `hinglish`, `ta`. `region` is one of `old-mysuru`, `north`, `kalyana`, `coastal`, `malnad`, `kodagu`, `outside`, `unknown`.

`type` is one of `Name`, `Place`, `Landmark`, `Family`, `Work`, `Language`. Return an empty `clues` array and `"understood": null` when nothing useful was said; the UI then offers a follow-up question.

The backend makes one Groq Chat Completions request for translation and clue extraction. It does not send case or interview identifiers to the provider. With no `GROQ_API_KEY`, the server still starts and this endpoint returns 503.

## Project structure

```
src/
  api/client.ts            all backend calls (mock switch lives here)
  components/              OrbMark (logo), AppHeader, CluePanel, ThemeToggle, Icons
  hooks/
    useGroqRecorder        mic → 16 kHz WAV → Groq Whisper (via backend)
    useSpeak               reads questions aloud
  lib/analysis.ts          contradictions and lead matching
  lib/languages.ts         languages, Whisper language hints, regional accents
  lib/wav.ts               audio → 16 kHz WAV encoder
  lib/ambient.ts           generated ambient background music
  mock/                    questions, keyword list, fictional reference areas, mock extractor
  pages/                   Landing, NewCase, Interview
  store/CaseStore.tsx      cases, interviews and clues (localStorage)
  config.ts                app name and tagline, change them here
server/
  main.py                  FastAPI endpoints for Groq Whisper and GroqCloud
  tests/                   Mocked backend API tests
  Dockerfile
Dockerfile                 frontend image (Vite build → nginx)
nginx.conf                 serves the app, forwards /api to the api container
docker-compose.yml
.env.example               every environment variable, with placeholders
```

## Known limitations

- Tulu, Konkani, Kodava, Beary and Lambani use the closest configured language hint; verify transcripts carefully.
- Mixed language sentences may be transcribed in a single script.
- Whisper does not return a confidence score from this endpoint, so the app warns based on recording volume instead.
- Read-aloud needs a voice for that language on the device (Kannada voices are common on Android). Otherwise the browser uses its default voice.
- Questions are not yet translated into Assamese, Sanskrit or Sindhi (shown in Hindi). All question wording should be checked by native speakers before any pilot.
- The mock translation is word-by-word and marked "rough". Real translation comes from the backend.
- The reference database is fictional, as required by the brief.
- The app helps most when a patient can say at least a few words.

## Team

**tech aviv**: A, N, V

## License

MIT
