import type { Clue, Contradiction, Lead } from '../types'
import { REFERENCE_AREAS } from '../mock/referenceAreas'

/** Flags places that differ between interviews. Staff decide which is right. */
export function findContradictions(clues: Clue[]): Contradiction[] {
  const places = clues.filter((c) => c.type === 'Place')
  const distinct = [...new Set(places.map((c) => c.value))]
  if (distinct.length < 2) return []

  const byValue = distinct.map((v) => {
    const first = places.filter((c) => c.value === v).sort((a, b) => a.date.localeCompare(b.date))[0]
    return `“${v}” (interview ${first.interviewNumber})`
  })
  return [
    {
      type: 'Place',
      message: `Different places mentioned: ${byValue.join(' vs ')}. Ask again to clarify.`,
    },
  ]
}

/** Compares clues with the fictional reference list and explains each match. */
export function findLeads(clues: Clue[]): Lead[] {
  const places = new Set(clues.filter((c) => c.type === 'Place').map((c) => c.value))
  const features = new Set(clues.filter((c) => c.type === 'Landmark' || c.type === 'Work').map((c) => c.value))

  const leads: Lead[] = []
  for (const area of REFERENCE_AREAS) {
    let score = 0
    const reasons: string[] = []
    if (places.has(area.place)) {
      score += 3
      reasons.push(`Patient mentioned ${area.place}`)
    }
    const matched = area.features.filter((f) => features.has(f))
    if (matched.length) {
      score += matched.length
      reasons.push(`Matches ${matched.map((m) => m.toLowerCase()).join(', ')}`)
    }
    if (score >= 3) {
      leads.push({
        id: area.id,
        area: area.area,
        district: area.district,
        score,
        reasons,
        strength: score >= 5 ? 'moderate' : 'weak',
      })
    }
  }
  return leads.sort((a, b) => b.score - a.score).slice(0, 3)
}
