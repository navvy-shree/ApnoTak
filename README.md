# Pehchaan

> Turning a patient's scattered memories into leads home.

**Pehchaan** (working name) is a voice-first web app that helps hospital social workers and nurses collect and connect identity clues from **unidentified patients**. Patients answer simple questions by speaking in Tamil, English or a mix of both. The app transcribes and translates each answer, pulls out names, places, landmarks and family members, links clues across interviews, flags contradictions and suggests **unverified** leads for staff to check.

Built by team **tech aviv** for the Scaler × Flow **Build for Bharat** voice-first challenge (Healthcare access).

---

## The problem

Some patients arrive in hospital unable to say who they are, because of memory loss, head injury, illness or a language barrier. They may remember only fragments: a village name, a temple near home, a sister's name. Those fragments come out slowly, over several conversations with different staff on different shifts, and they are easy to lose in scattered notes.

## What the app does

1. **Create a case.** Anonymous case ID, preferred language, and recorded permission before anything is captured.
2. **Ask by voice.** Questions are read aloud one at a time in the patient's language.
3. **Capture the answer.** The patient speaks naturally. The app shows the original words, an English translation and a speech-confidence indicator, and warns when the audio was unclear.
4. **Confirm before saving.** *"I understood a possible location: Cuddalore and a landmark: temple. Is that correct?"* Nothing is saved without a staff member's confirmation. If no clue is found, the app offers a follow-up question instead of guessing.
5. **Connect interviews.** Every clue keeps the patient's exact words, the interview number and the date. Conflicting places are flagged.
6. **Suggest leads.** Clues are compared with a small **fictional** reference list, and each possible area comes with the reasons it matched.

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
| Voice input | Browser Web Speech API (`ta-IN`, `en-IN`) |
| Voice output | Browser `speechSynthesis` (questions read aloud) |
| Clue extraction | Backend API (in progress). An offline mock is included so the frontend works on its own. |
| Storage | `localStorage` in the prototype |

## Getting started

Requires Node.js 20 or newer.

```bash
git clone <your-repo-url>
cd <repo-folder>
npm install
cp .env.example .env     # optional; the defaults use the offline mock
npm run dev
```

Open http://localhost:5173 in **Chrome** (voice input works best there). Allow the microphone when asked.

Other scripts:

```bash
npm run build     # type-check and build to dist/
npm run preview   # serve the production build
npm run lint      # oxlint
```

### Trying it without a microphone

- **Open demo case** on the home page loads case `UP-0427` with clues from an earlier interview.
- **Use sample answer (demo)** plays a recorded-style Tamil answer for the current question.
- **Type instead** lets you enter what the patient said.

Try the first two questions: question 1 creates a contradiction with the earlier "Villupuram" clue and a first lead, and question 2 shows the low-confidence warning.

---

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_USE_MOCK` | `true` | `true` uses the built-in offline extractor. `false` calls the backend. |
| `VITE_API_URL` | `http://localhost:8000` | Backend base URL |

No API keys are used in the frontend. Speech-to-text and LLM keys belong on the backend only. `.env` is git-ignored.

## Backend contract

The frontend makes one call per answer, from `src/api/client.ts`:

`POST /api/process-answer`

```json
{
  "caseId": "UP-0427",
  "interviewId": "abc123",
  "questionId": "home",
  "text": "கடலூர்… கோயில் பக்கத்துல தான் வீடு",
  "language": "ta",
  "confidence": 0.82
}
```

Response:

```json
{
  "original": "கடலூர்… கோயில் பக்கத்துல தான் வீடு",
  "translation": "Cuddalore… the house was near the temple",
  "translationIsRough": false,
  "confidence": 0.82,
  "clues": [
    { "type": "Place", "value": "Cuddalore" },
    { "type": "Landmark", "value": "Temple" }
  ],
  "understood": "a possible location: Cuddalore and a landmark: temple"
}
```

`type` is one of `Name`, `Place`, `Landmark`, `Family`, `Work`, `Language`. Return an empty `clues` array and `"understood": null` when nothing useful was said; the UI then offers a follow-up question.

## Project structure

```
src/
  api/client.ts            all backend calls (mock switch lives here)
  components/              CompassMark, AppHeader, CluePanel, Icons
  hooks/
    useSpeechRecognition   mic → transcript + confidence
    useSpeak               reads questions aloud
  lib/analysis.ts          contradictions and lead matching
  mock/                    questions, keyword list, fictional reference areas, mock extractor
  pages/                   Landing, NewCase, Interview
  store/CaseStore.tsx      cases, interviews and clues (localStorage)
  config.ts                app name and tagline, change them here
```

## Known limitations

- Browser speech recognition is strongest in Chrome. Tamil-English mixed speech is handled better by dedicated Indian-language models (e.g. Sarvam AI, Bhashini), which the backend can use.
- Read-aloud in Tamil needs a Tamil voice on the device. Otherwise the browser uses its default voice.
- The mock translation is word-by-word and marked "rough". Real translation comes from the backend.
- The reference database is fictional, as required by the brief.
- The app helps most when a patient can say at least a few words.

## Team

**tech aviv**: A, N, V

## License

MIT
