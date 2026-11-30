import type { CaseLanguage, DraftClue, ProcessResult } from '../types'
import { GAZETTEER, NAME_SPELLINGS, PHRASE_TRANSLATIONS, WORD_TRANSLATIONS } from './gazetteer'

// Indian scripts (Devanagari … Malayalam) and Arabic script (Urdu, Sindhi)
const INDIC = /[\u0900-\u0DFF\u0600-\u06FF]/

function normalise(text: string) {
  return text.replace(/\.\.\./g, '…').replace(/\s+/g, ' ').trim()
}

function roughTranslate(text: string): { translation: string; rough: boolean } {
  const clean = normalise(text)
  if (PHRASE_TRANSLATIONS[clean]) return { translation: PHRASE_TRANSLATIONS[clean], rough: false }
  if (!INDIC.test(clean)) return { translation: clean, rough: false }

  const words = clean.split(/(\s+|…|,)/)
  const out = words.map((w) => {
    if (!INDIC.test(w)) return w
    const entry = GAZETTEER.find((g) => g.aliases.some((a) => INDIC.test(a) && w.startsWith(a)))
    if (entry) return entry.value
    if (NAME_SPELLINGS[w]) return NAME_SPELLINGS[w]
    const key = Object.keys(WORD_TRANSLATIONS).find((k) => w.startsWith(k))
    return key ? WORD_TRANSLATIONS[key] : w
  })
  return { translation: out.join(''), rough: true }
}

function findName(text: string): string | null {
  const en = text.match(/(?:name is|named|called)\s+([A-Za-z]+)/i)
  if (en) return en[1][0].toUpperCase() + en[1].slice(1)
  const indic = text.match(/(?:ಹೆಸರು|ಹೆಸ್ರು|नाम|नाव|పేరు|نام)\s*([^\s…,.?]+)/)
  if (indic) return NAME_SPELLINGS[indic[1]] ?? indic[1]
  return null
}

function describe(clues: DraftClue[]): string | null {
  if (clues.length === 0) return null
  const parts = clues.map((c) => {
    switch (c.type) {
      case 'Place':
        return `a possible location: ${c.value}`
      case 'Landmark':
        return `a landmark: ${c.value.toLowerCase()}`
      case 'Family':
        return `a family member: ${c.value.toLowerCase()}`
      case 'Name':
        return `a possible name: ${c.value}`
      case 'Work':
        return `possible work: ${c.value.toLowerCase()}`
      default:
        return `${c.type.toLowerCase()}: ${c.value}`
    }
  })
  if (parts.length === 1) return parts[0]
  return parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1]
}

/** Offline stand-in for POST /api/process-answer */
export async function mockProcessAnswer(text: string, _lang: CaseLanguage, _region: string, confidence: number | null): Promise<ProcessResult> {
  await new Promise((r) => setTimeout(r, 600)) // feels like a network call
  const lower = ` ${normalise(text).toLowerCase()} `

  const clues: DraftClue[] = []
  for (const g of GAZETTEER) {
    if (g.aliases.some((a) => lower.includes(a)) && !clues.some((c) => c.type === g.type && c.value === g.value)) {
      clues.push({ type: g.type, value: g.value })
    }
  }
  const name = findName(text)
  if (name) clues.push({ type: 'Name', value: name })

  const { translation, rough } = roughTranslate(text)
  return {
    original: normalise(text),
    translation,
    translationIsRough: rough,
    confidence,
    clues,
    understood: describe(clues),
  }
}
