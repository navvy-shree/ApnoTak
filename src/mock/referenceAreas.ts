/**
 * FICTIONAL reference database for the prototype (the problem statement asks
 * for a small fictional one). Never treat a match as an identification.
 */
export interface ReferenceArea {
  id: string
  area: string
  district: string
  place: string
  features: string[]
}

export const REFERENCE_AREAS: ReferenceArea[] = [
  {
    id: 'mandya-town',
    area: 'Mandya – Old Town',
    district: 'Mandya',
    place: 'Mandya',
    features: ['Temple', 'Bus stand', 'Market', 'Sugar factory', 'Farming'],
  },
  {
    id: 'maddur',
    area: 'Maddur – Market road',
    district: 'Mandya',
    place: 'Maddur',
    features: ['Market', 'Temple', 'Farming', 'River'],
  },
  {
    id: 'mysuru-mandi',
    area: 'Mysuru – Mandi Mohalla',
    district: 'Mysuru',
    place: 'Mysuru',
    features: ['Market', 'Mosque', 'Bus stand', 'Railway station'],
  },
  {
    id: 'kalaburagi-old',
    area: 'Kalaburagi – Old City',
    district: 'Kalaburagi',
    place: 'Kalaburagi',
    features: ['Dargah', 'Mosque', 'Market', 'Bus stand'],
  },
  {
    id: 'belagavi-camp',
    area: 'Belagavi – Shahapur',
    district: 'Belagavi',
    place: 'Belagavi',
    features: ['Temple', 'Market', 'Weaving', 'Railway station'],
  },
  {
    id: 'udupi-coast',
    area: 'Udupi – Malpe coast',
    district: 'Udupi',
    place: 'Udupi',
    features: ['Beach', 'Fishing', 'Temple', 'Church'],
  },
]
