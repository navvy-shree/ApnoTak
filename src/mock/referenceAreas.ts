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
    id: 'cud-old-town',
    area: 'Cuddalore – Old Town',
    district: 'Cuddalore',
    place: 'Cuddalore',
    features: ['Temple', 'Bus stand', 'Market', 'Beach', 'Fishing'],
  },
  {
    id: 'vpm-railway',
    area: 'Villupuram – Railway Colony',
    district: 'Villupuram',
    place: 'Villupuram',
    features: ['Railway station', 'Market', 'Bus stand'],
  },
  {
    id: 'pnr-market',
    area: 'Panruti – Market area',
    district: 'Cuddalore',
    place: 'Panruti',
    features: ['Market', 'Temple', 'Farming'],
  },
  {
    id: 'cdm-temple',
    area: 'Chidambaram – Temple town',
    district: 'Cuddalore',
    place: 'Chidambaram',
    features: ['Temple', 'River', 'School'],
  },
  {
    id: 'py-coast',
    area: 'Puducherry – Coastal wards',
    district: 'Puducherry',
    place: 'Puducherry',
    features: ['Beach', 'Fishing', 'Church'],
  },
]
