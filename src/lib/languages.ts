/**
 * Speech-to-text uses Groq Whisper through the backend. The app's language
 * choices map to ISO 639-1 codes; for mixed or regional languages, the first
 * configured code is sent as the primary language hint.
 */
export type QuestionLang = 'kn' | 'en' | 'hi' | 'ur' | 'te' | 'mr' | 'ta' | 'ml' | 'bn' | 'gu' | 'pa'

export type LanguageId =
  | 'kn'
  | 'kn-en'
  | 'tcy'
  | 'kok'
  | 'kodava'
  | 'beary'
  | 'lambani'
  | 'ur'
  | 'en'
  | 'hi'
  | 'hinglish'
  | 'bn'
  | 'ta'
  | 'te'
  | 'ml'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'as'
  | 'sa'
  | 'sd'

export type LanguageGroup = 'karnataka' | 'india'

export interface LanguageInfo {
  id: LanguageId
  label: string
  native: string
  group: LanguageGroup
  sttCodes: string[]
  /** true when the selected language has a direct Whisper language code */
  sttNative: boolean
  questionLang: QuestionLang
  note?: string
}

export const LANGUAGES: LanguageInfo[] = [
  // ── Karnataka ───────────────────────────────────────────────
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', group: 'karnataka', sttCodes: ['kn'], sttNative: true, questionLang: 'kn' },
  {
    id: 'kn-en', label: 'Kannada + English', native: 'ಕನ್ನಡ + English', group: 'karnataka',
    sttCodes: ['kn', 'en'], sttNative: true, questionLang: 'kn',
    note: 'For mixed Kannada and English, Kannada is the primary transcription language hint.',
  },
  {
    id: 'ur', label: 'Urdu / Dakhini', native: 'اردو / دکنی', group: 'karnataka',
    sttCodes: ['ur', 'hi'], sttNative: true, questionLang: 'ur',
    note: 'Dakhini is common in Kalaburagi, Bidar, Vijayapura and Bengaluru.',
  },
  {
    id: 'tcy', label: 'Tulu', native: 'ತುಳು', group: 'karnataka',
    sttCodes: ['kn'], sttNative: false, questionLang: 'kn',
    note: 'Tulu uses Kannada as the closest transcription language hint.',
  },
  {
    id: 'kok', label: 'Konkani', native: 'ಕೊಂಕಣಿ', group: 'karnataka',
    sttCodes: ['kn', 'mr'], sttNative: false, questionLang: 'kn',
    note: 'Konkani uses Kannada as the primary transcription language hint.',
  },
  {
    id: 'kodava', label: 'Kodava', native: 'ಕೊಡವ ತಕ್ಕ್', group: 'karnataka',
    sttCodes: ['kn'], sttNative: false, questionLang: 'kn',
    note: 'Kodava uses Kannada as the closest transcription language hint.',
  },
  {
    id: 'beary', label: 'Beary', native: 'ಬ್ಯಾರಿ', group: 'karnataka',
    sttCodes: ['ml', 'kn'], sttNative: false, questionLang: 'kn',
    note: 'Beary uses Malayalam as the primary transcription language hint.',
  },
  {
    id: 'lambani', label: 'Lambani / Banjara', native: 'ಲಂಬಾಣಿ', group: 'karnataka',
    sttCodes: ['hi', 'kn'], sttNative: false, questionLang: 'kn',
    note: 'Lambani uses Hindi as the primary transcription language hint.',
  },

  // ── Other Indian languages supported by Whisper ───────────
  { id: 'en', label: 'English', native: 'English', group: 'india', sttCodes: ['en'], sttNative: true, questionLang: 'en' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', group: 'india', sttCodes: ['hi'], sttNative: true, questionLang: 'hi' },
  {
    id: 'hinglish', label: 'Hinglish', native: 'Hinglish', group: 'india',
    sttCodes: ['hi', 'en'], sttNative: true, questionLang: 'hi',
  },
  { id: 'bn', label: 'Bengali', native: 'বাংলা', group: 'india', sttCodes: ['bn'], sttNative: true, questionLang: 'bn' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்', group: 'india', sttCodes: ['ta'], sttNative: true, questionLang: 'ta' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు', group: 'india', sttCodes: ['te'], sttNative: true, questionLang: 'te' },
  { id: 'ml', label: 'Malayalam', native: 'മലയാളം', group: 'india', sttCodes: ['ml'], sttNative: true, questionLang: 'ml' },
  { id: 'mr', label: 'Marathi', native: 'मराठी', group: 'india', sttCodes: ['mr'], sttNative: true, questionLang: 'mr' },
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી', group: 'india', sttCodes: ['gu'], sttNative: true, questionLang: 'gu' },
  { id: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', group: 'india', sttCodes: ['pa'], sttNative: true, questionLang: 'pa' },
  {
    id: 'as', label: 'Assamese', native: 'অসমীয়া', group: 'india',
    sttCodes: ['as'], sttNative: true, questionLang: 'hi',
    note: 'Questions are not translated into Assamese yet, so they are shown in Hindi. Rephrase in Assamese if needed.',
  },
  {
    id: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', group: 'india',
    sttCodes: ['sa'], sttNative: true, questionLang: 'hi',
    note: 'Questions are shown in Hindi.',
  },
  {
    id: 'sd', label: 'Sindhi', native: 'سنڌي', group: 'india',
    sttCodes: ['sd'], sttNative: true, questionLang: 'hi',
    note: 'Questions are not translated into Sindhi yet, so they are shown in Hindi. Rephrase in Sindhi if needed.',
  },
]

export const LANGUAGE_GROUPS: { id: LanguageGroup; label: string }[] = [
  { id: 'karnataka', label: 'Karnataka' },
  { id: 'india', label: 'Other Indian languages' },
]

export function getLanguage(id: string): LanguageInfo {
  return LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]
}

export const QUESTION_LANG_SPEECH: Record<QuestionLang, string> = {
  kn: 'kn-IN', en: 'en-IN', hi: 'hi-IN', ur: 'ur-IN', te: 'te-IN', mr: 'mr-IN',
  ta: 'ta-IN', ml: 'ml-IN', bn: 'bn-IN', gu: 'gu-IN', pa: 'pa-IN',
}

export const QUESTION_LANG_LABEL: Record<QuestionLang, string> = {
  kn: 'ಕನ್ನಡ', en: 'English', hi: 'हिन्दी', ur: 'اردو', te: 'తెలుగు', mr: 'मराठी',
  ta: 'தமிழ்', ml: 'മലയാളം', bn: 'বাংলা', gu: 'ગુજરાતી', pa: 'ਪੰਜਾਬੀ',
}

export const QUESTION_LANG_NAME: Record<QuestionLang, string> = {
  kn: 'Kannada', en: 'English', hi: 'Hindi', ur: 'Urdu', te: 'Telugu', mr: 'Marathi',
  ta: 'Tamil', ml: 'Malayalam', bn: 'Bengali', gu: 'Gujarati', pa: 'Punjabi',
}

export const isRtl = (l: QuestionLang) => l === 'ur'

/** Regional accents / dialect areas of Karnataka. Sent to the backend as a hint. */
export type RegionId = 'old-mysuru' | 'north' | 'kalyana' | 'coastal' | 'malnad' | 'kodagu' | 'outside' | 'unknown'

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
  { id: 'outside', label: 'Outside Karnataka', places: 'Accent from another state' },
  { id: 'unknown', label: 'Not sure', places: 'Accent not known yet' },
]

/** Link languages commonly spoken with a Karnataka accent (besides Karnataka's own languages). */
const KARNATAKA_ACCENT_LINK_LANGS: LanguageId[] = ['en']

/**
 * Accent choices that make sense for a language. Karnataka's regional accents
 * only apply to Karnataka languages and common link languages; for others
 * (e.g. Bengali) only "Outside Karnataka" and "Not sure" are offered.
 */
export function regionsFor(lang: LanguageInfo): RegionInfo[] {
  if (lang.group === 'karnataka' || KARNATAKA_ACCENT_LINK_LANGS.includes(lang.id)) return REGIONS
  return REGIONS.filter((r) => r.id === 'outside' || r.id === 'unknown')
}

export function getRegion(id?: string): RegionInfo {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[REGIONS.length - 1]
}
