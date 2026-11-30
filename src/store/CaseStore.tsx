import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CaseLanguage, Clue, DraftClue, Interview, PatientCase } from '../types'
import { getLanguage, getRegion, type RegionId } from '../lib/languages'

const STORAGE_KEY = 'pehchaan.cases.v2'

const uid = () => Math.random().toString(36).slice(2, 10)
const now = () => new Date().toISOString()

export function newCaseId() {
  return 'UP-' + String(Math.floor(1000 + Math.random() * 9000))
}

interface CaseStore {
  cases: Record<string, PatientCase>
  createCase: (opts: { id: string; language: CaseLanguage; region: RegionId; ward?: string }) => PatientCase
  startInterview: (caseId: string) => Interview | null
  endInterview: (caseId: string) => void
  saveClues: (caseId: string, drafts: DraftClue[], source: { original: string; translation: string; confidence: number | null }) => void
  loadDemoCase: () => string
  deleteCase: (caseId: string) => void
}

const Ctx = createContext<CaseStore | null>(null)

function load(): Record<string, PatientCase> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Record<string, PatientCase>) : {}
  } catch {
    return {}
  }
}

export function activeInterview(c: PatientCase): Interview | undefined {
  return c.interviews.find((i) => !i.endedAt)
}

export function CaseProvider({ children }: { children: ReactNode }) {
  const [cases, setCases] = useState<Record<string, PatientCase>>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cases))
    } catch {
      /* storage full or blocked: keep working in memory */
    }
  }, [cases])

  const update = useCallback((id: string, fn: (c: PatientCase) => PatientCase) => {
    setCases((all) => (all[id] ? { ...all, [id]: fn(all[id]) } : all))
  }, [])

  const createCase: CaseStore['createCase'] = useCallback(({ id, language, region, ward }) => {
    const first: Interview = { id: uid(), number: 1, startedAt: now() }
    const langLabel = getLanguage(language).label
    const intake = region === 'unknown' ? langLabel : `${langLabel} (${getRegion(region).label} accent)`
    const c: PatientCase = {
      id,
      createdAt: now(),
      language,
      region,
      ward,
      consent: true,
      interviews: [first],
      clues: [
        {
          id: uid(),
          type: 'Language',
          value: intake,
          original: 'Noted by staff at intake',
          translation: 'Noted by staff at intake',
          interviewId: first.id,
          interviewNumber: 1,
          date: now(),
          status: 'unverified',
          confidence: null,
        },
      ],
    }
    setCases((all) => ({ ...all, [id]: c }))
    return c
  }, [])

  const startInterview: CaseStore['startInterview'] = useCallback(
    (caseId) => {
      const c = cases[caseId]
      if (!c) return null
      const existing = activeInterview(c)
      if (existing) return existing
      const interview: Interview = { id: uid(), number: c.interviews.length + 1, startedAt: now() }
      update(caseId, (x) => ({ ...x, interviews: [...x.interviews, interview] }))
      return interview
    },
    [cases, update],
  )

  const endInterview: CaseStore['endInterview'] = useCallback(
    (caseId) => {
      update(caseId, (x) => ({
        ...x,
        interviews: x.interviews.map((i) => (i.endedAt ? i : { ...i, endedAt: now() })),
      }))
    },
    [update],
  )

  const saveClues: CaseStore['saveClues'] = useCallback(
    (caseId, drafts, source) => {
      update(caseId, (x) => {
        const interview = activeInterview(x) ?? x.interviews[x.interviews.length - 1]
        const clues: Clue[] = drafts.map((d) => ({
          id: uid(),
          type: d.type,
          value: d.value,
          original: source.original,
          translation: source.translation,
          interviewId: interview.id,
          interviewNumber: interview.number,
          date: now(),
          status: 'unverified',
          confidence: source.confidence,
        }))
        return { ...x, clues: [...clues, ...x.clues] }
      })
    },
    [update],
  )

  const loadDemoCase = useCallback(() => {
    const id = 'UP-0427'
    const first: Interview = { id: 'demo-int-1', number: 1, startedAt: '2026-11-27T10:00:00.000Z', endedAt: '2026-11-27T10:20:00.000Z' }
    const base = { interviewId: first.id, interviewNumber: 1, date: '2026-11-27T10:05:00.000Z', status: 'unverified' as const }
    const demo: PatientCase = {
      id,
      createdAt: '2026-11-27T09:30:00.000Z',
      language: 'kn',
      region: 'old-mysuru',
      ward: 'Ward 6B',
      consent: true,
      interviews: [first, { id: uid(), number: 2, startedAt: now() }],
      clues: [
        { ...base, id: uid(), type: 'Place', value: 'Mysuru', original: 'ಮೈಸೂರು… ಬಸ್', translation: 'Mysuru… bus', confidence: 0.61 },
        { ...base, id: uid(), type: 'Language', value: 'Kannada (Old Mysuru accent)', original: 'Spoke only Kannada on admission', translation: 'Spoke only Kannada on admission', confidence: null },
      ],
    }
    setCases((all) => ({ ...all, [id]: demo }))
    return id
  }, [])

  const deleteCase = useCallback((caseId: string) => {
    setCases((all) => {
      const next = { ...all }
      delete next[caseId]
      return next
    })
  }, [])

  const value = useMemo(
    () => ({ cases, createCase, startInterview, endInterview, saveClues, loadDemoCase, deleteCase }),
    [cases, createCase, startInterview, endInterview, saveClues, loadDemoCase, deleteCase],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCases() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCases must be used inside <CaseProvider>')
  return ctx
}
