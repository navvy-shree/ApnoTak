import type { CaseLanguage, ProcessResult } from '../types'
import { mockProcessAnswer } from '../mock/mockExtract'

/**
 * Every backend call goes through this file.
 * While the backend is being built, USE_MOCK keeps the app fully working offline.
 * Set VITE_USE_MOCK=false and VITE_API_URL in .env to use the real API.
 */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'

export interface ProcessAnswerInput {
  caseId: string
  interviewId: string
  questionId: string
  text: string
  language: CaseLanguage
  /** Regional accent / dialect area, a hint for speech and extraction */
  region: string
  confidence: number | null
}

export async function processAnswer(input: ProcessAnswerInput): Promise<ProcessResult> {
  if (USE_MOCK) return mockProcessAnswer(input.text, input.language, input.region, input.confidence)

  const res = await fetch(`${API_URL}/api/process-answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw new Error(`Server error (${res.status})`)
  return (await res.json()) as ProcessResult
}
