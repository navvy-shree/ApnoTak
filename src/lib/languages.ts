/**
 * Languages and regional accents of Karnataka.
 *
 * `speechLang` is the browser speech model used for listening.
 * Browsers have no models yet for Tulu, Konkani, Kodava, Beary or Lambani,
 * so those use the closest available model and are flagged in the UI.
 * The backend (e.g. Sarvam AI / Bhashini) should use dedicated models.
 */
export type QuestionLang = 'kn' | 'en' | 'hi' | 'ur' | 'te' | 'mr'

export type LanguageId =
  | 'kn'
  | 'kn-en'
  | 'en'
  | 'hi'
  | 'ur'
  | 'te'
  | 'mr'
  | 'tcy'
  | 'kok'
  | 'kodava'
  | 'beary'
  | 'lambani'

export interface LanguageInfo {
  id: LanguageId
  label: string
  native: string
  speechLang: string
  /** Language the questions are shown and read aloud in */
  questionLang: QuestionLang
  /** true when the browser has a speech model for this language */
  browserModel: boolean
  note?: string
}

export const LANGUAGES: LanguageInfo[] = [
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', speechLang: 'kn-IN', questionLang: 'kn', browserModel: true },
  {
    id: 'kn-en',
    label: 'Kannada + English',
    native: 'ಕನ್ನಡ + English',
    speechLang: 'kn-IN',
    questionLang: 'kn',
    browserModel: true,
    note: 'Mixed speech. English words inside Kannada speech are usually picked up.',
  },
  { id: 'en', label: 'English', native: 'English', speechLang: 'en-IN', questionLang: 'en', browserModel: true },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', speechLang: 'hi-IN', questionLang: 'hi', browserModel: true },
  {
    id: 'ur',
    label: 'Urdu / Dakhini',
    native: 'اردو / دکنی',
    speechLang: 'ur-IN',
    questionLang: 'ur',
    browserModel: true,
    note: 'Dakhini is common in Kalaburagi, Bidar, Vijayapura and Bengaluru.',
  },
  {
    id: 'te',
    label: 'Telugu',
    native: 'తెలుగు',
    speechLang: 'te-IN',
    questionLang: 'te',
    browserModel: true,
    note: 'Common in Ballari, Raichur, Kolar and Chikkaballapura.',
  },
  {
    id: 'mr',
    label: 'Marathi',
    native: 'मराठी',
    speechLang: 'mr-IN',
    questionLang: 'mr',
    browserModel: true,
    note: 'Common in Belagavi and Bidar.',
  },
  {
    id: 'tcy',
    label: 'Tulu',
    native: 'ತುಳು',
    speechLang: 'kn-IN',
    questionLang: 'kn',
    browserModel: false,
    note: 'No browser speech model for Tulu yet. Listening with the Kannada model.',
  },
  {
    id: 'kok',
    label: 'Konkani',
    native: 'ಕೊಂಕಣಿ',
    speechLang: 'kn-IN',
    questionLang: 'kn',
    browserModel: false,
    note: 'No browser speech model for Konkani yet. Listening with the Kannada model.',
  },
  {
    id: 'kodava',
    label: 'Kodava',
    native: 'ಕೊಡವ ತಕ್ಕ್',
    speechLang: 'kn-IN',
    questionLang: 'kn',
    browserModel: false,
    note: 'No browser speech model for Kodava yet. Listening with the Kannada model.',
  },
  {
    id: 'beary',
    label: 'Beary',
    native: 'ಬ್ಯಾರಿ',
    speechLang: 'ml-IN',
    questionLang: 'kn',
    browserModel: false,
    note: 'No browser speech model for Beary yet. Listening with the Malayalam model, the closest available.',
  },
  {
    id: 'lambani',
    label: 'Lambani / Banjara',
    native: 'ಲಂಬಾಣಿ',
    speechLang: 'hi-IN',
    questionLang: 'kn',
    browserModel: false,
    note: 'No browser speech model for Lambani yet. Listening with the Hindi model, the closest available.',
  },
]

export function getLanguage(id: string): LanguageInfo {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]
}

export const QUESTION_LANG_SPEECH: Record<QuestionLang, string> = {
  kn: 'kn-IN',
  en: 'en-IN',
  hi: 'hi-IN',
  ur: 'ur-IN',
  te: 'te-IN',
  mr: 'mr-IN',
}

export const QUESTION_LANG_LABEL: Record<QuestionLang, string> = {
  kn: 'ಕನ್ನಡ',
  en: 'English',
  hi: 'हिन्दी',
  ur: 'اردو',
  te: 'తెలుగు',
  mr: 'मराठी',
}

export const QUESTION_LANG_NAME: Record<QuestionLang, string> = {
  kn: 'Kannada',
  en: 'English',
  hi: 'Hindi',
  ur: 'Urdu',
  te: 'Telugu',
  mr: 'Marathi',
}

export const isRtl = (l: QuestionLang) => l === 'ur'

/** Regional accents / dialect areas. Sent to the backend as a hint. */
export type RegionId = 'old-mysuru' | 'north' | 'kalyana' | 'coastal' | 'malnad' | 'kodagu' | 'unknown'

export interface RegionInfo {
  id: RegionId
  label: string
  places: string
}

export const REGIONS: RegionInfo[] = [
  { id: 'old-mysuru', label: 'Old Mysuru & Bengaluru', places: 'Mysuru, Mandya, Hassan, Tumakuru, Bengaluru' },
  { id: 'north', label: 'North Karnataka', places: 'Dharwad, Hubballi, Belagavi, Vijayapura, Bagalkot' },
  { id: 'kalyana', label: 'Kalyana-Karnataka', places: 'Kalaburagi, Raichur, Ballari, Bidar, Koppal' },
  { id: 'coastal', label: 'Coastal Karnataka', places: 'Mangaluru, Udupi, Kundapura, Karwar' },
  { id: 'malnad', label: 'Malnad', places: 'Shivamogga, Chikkamagaluru, Sakleshpur' },
  { id: 'kodagu', label: 'Kodagu', places: 'Madikeri, Virajpet, Somwarpet' },
  { id: 'unknown', label: 'Not sure', places: 'Accent not known yet' },
]

export function getRegion(id?: string): RegionInfo {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[REGIONS.length - 1]
}
