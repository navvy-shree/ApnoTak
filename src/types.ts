export type CaseLanguage = 'ta' | 'en' | 'mixed'

export type ClueType = 'Name' | 'Place' | 'Landmark' | 'Family' | 'Work' | 'Language'

export type ClueStatus = 'unverified' | 'confirmed' | 'contradicted'

export interface Clue {
  id: string
  type: ClueType
  value: string
  /** The patient's exact words this clue came from */
  original: string
  translation: string
  interviewId: string
  interviewNumber: number
  date: string // ISO
  status: ClueStatus
  confidence: number | null
}

export interface Interview {
  id: string
  number: number
  startedAt: string
  endedAt?: string
}

export interface PatientCase {
  id: string
  createdAt: string
  language: CaseLanguage
  ward?: string
  consent: boolean
  interviews: Interview[]
  clues: Clue[]
}

/** A clue suggested by the extractor, before staff confirm it */
export interface DraftClue {
  type: ClueType
  value: string
}

export interface Question {
  id: string
  ta: string
  en: string
}

/** What the backend (or the mock) returns for one spoken answer */
export interface ProcessResult {
  original: string
  translation: string
  translationIsRough: boolean
  confidence: number | null
  clues: DraftClue[]
  /** Short sentence used in "I understood … Is that correct?" */
  understood: string | null
}

export interface Lead {
  id: string
  area: string
  district: string
  score: number
  reasons: string[]
  strength: 'weak' | 'moderate'
}

export interface Contradiction {
  type: ClueType
  message: string
}
