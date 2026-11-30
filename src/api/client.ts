import type { CaseLanguage, ProcessResult } from '../types'
import { mockProcessAnswer } from '../mock/mockExtract'

/**
 * Every backend call goes through this file.
 *
 * VITE_USE_MOCK     "true" (default) extracts clues with the offline mock;
 *                   "false" calls the backend's /api/process-answer.
 * VITE_API_URL      backend base URL. Empty means same origin (Docker: nginx
 *                   forwards /api to the backend container).
 *
 * The Groq API key lives only on the backend and is never sent to the browser.
 */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

async function postJson<T>(path: string, body: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error(`can't reach the backend${API_URL ? ` at ${API_URL}` : ''}. Is it running?`)
  }
  if (!res.ok) {
    let detail = ''
    try {
      const j = (await res.json()) as { detail?: string }
      detail = j.detail ? `: ${j.detail}` : ''
    } catch {
      /* not JSON */
    }
    throw new Error(`server error ${res.status}${detail}`)
  }
  return (await res.json()) as T
}

// ── Backend status ─────────────────────────────────────────────────

export type BackendStatus = 'checking' | 'ready' | 'key-not-set' | 'offline'

export async function getBackendStatus(): Promise<Exclude<BackendStatus, 'checking'>> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 4000)
    const res = await fetch(`${API_URL}/api/health`, { signal: ctrl.signal })
    clearTimeout(t)
    if (!res.ok) return 'offline'
    const j = (await res.json()) as { groq_stt_available?: boolean }
    return j.groq_stt_available ? 'ready' : 'key-not-set'
  } catch {
    return 'offline'
  }
}

// ── Speech to text (Groq Whisper, via backend proxy) ───────────────

export interface TranscribeInput {
  /** base64 16 kHz mono WAV */
  audio: string
  /** ISO 639-1 codes, e.g. ["kn"] or ["kn", "en"] for mixed speech */
  language: string[]
  /** Uncommon words that may help with spelling in the transcription. */
  dictionary: string[]
}

export interface TranscribeResult {
  text: string
  detectedLanguage?: string
}

export async function transcribeWithGroq(input: TranscribeInput): Promise<TranscribeResult> {
  const r = await postJson<{ text: string; detected_language?: string }>('/api/transcribe', input)
  return { text: r.text ?? '', detectedLanguage: r.detected_language }
}

// ── Clue extraction ────────────────────────────────────────────────

export interface ProcessAnswerInput {
  caseId: string
  interviewId: string
  questionId: string
  text: string
  language: CaseLanguage
  /** Regional accent / dialect area, a hint for extraction */
  region: string
  confidence: number | null
}

export async function processAnswer(input: ProcessAnswerInput): Promise<ProcessResult> {
  const offline = () => mockProcessAnswer(input.text, input.language, input.region, input.confidence)
  if (USE_MOCK) return offline()
  try {
    return await postJson<ProcessResult>('/api/process-answer', input)
  } catch (e) {
    // No key, rate limit or provider error: keep the interview going with the
    // offline keyword matcher instead of stopping on an error.
    console.warn('AI clue extraction unavailable, using offline matcher:', e)
    return offline()
  }
}
