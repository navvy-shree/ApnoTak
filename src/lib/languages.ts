/**
 * Languages the app supports.
 *
 * Speech-to-text runs on Wispr Flow (via our backend). Wispr Flow lists these
 * Indian languages: Hindi, Hinglish, Bengali, Tamil, Telugu, Malayalam, Kannada,
 * Gujarati, Marathi, Punjabi, Assamese, Sanskrit, Urdu and Sindhi (+ English).
 * Source: https://docs.wisprflow.ai/articles/5949239711-speak-in-100-languages
 *
 * Karnataka's languages without their own Wispr model (Tulu, Konkani, Kodava,
 * Beary, Lambani) send the closest supported languages and are flagged in the UI.
 *
 * `wisprCodes`  ISO 639-1 codes sent to Wispr. One code forces that language;
 *               several let Wispr pick among them (used for mixed speech).
 * `speechLang`  browser Web Speech model, used only as the fallback engine.
 * `questionLang` language the questions are shown and read aloud in.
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
  wisprCodes: string[]
  /** true when Wispr Flow lists this exact language */
  wisprNative: boolean
  speechLang: string
  /** true when the browser fallback has a model for this language */
  browserModel: boolean
  questionLang: QuestionLang
  note?: string
}

export const LANGUAGES: LanguageInfo[] = [
  // ── Karnataka ───────────────────────────────────────────────
  { id: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', group: 'karnataka', wisprCodes: ['kn'], wisprNative: true, speechLang: 'kn-IN', browserModel: true, questionLang: 'kn' },
  {
    id: 'kn-en', label: 'Kannada + English', native: 'ಕನ್ನಡ + English', group: 'karnataka',
    wisprCodes: ['kn', 'en'], wisprNative: true, speechLang: 'kn-IN', browserModel: true, questionLang: 'kn',
    note: 'Mixed speech. Wispr Flow picks one language per answer, so very mixed sentences may come out in one script.',
  },
  {
    id: 'ur', label: 'Urdu / Dakhini', native: 'اردو / دکنی', group: 'karnataka',
    wisprCodes: ['ur', 'hi'], wisprNative: true, speechLang: 'ur-IN', browserModel: true, questionLang: 'ur',
    note: 'Dakhini is common in Kalaburagi, Bidar, Vijayapura and Bengaluru.',
  },
  {
    id: 'tcy', label: 'Tulu', native: 'ತುಳು', group: 'karnataka',
    wisprCodes: ['kn'], wisprNative: false, speechLang: 'kn-IN', browserModel: false, questionLang: 'kn',
    note: 'Wispr Flow has no Tulu model yet. Transcribing as Kannada.',
  },
  {
    id: 'kok', label: 'Konkani', native: 'ಕೊಂಕಣಿ', group: 'karnataka',
    wisprCodes: ['kn', 'mr'], wisprNative: false, speechLang: 'kn-IN', browserModel: false, questionLang: 'kn',
    note: 'Wispr Flow has no Konkani model yet. Transcribing as Kannada or Marathi, the closest available.',
  },
  {
    id: 'kodava', label: 'Kodava', native: 'ಕೊಡವ ತಕ್ಕ್', group: 'karnataka',
    wisprCodes: ['kn'], wisprNative: false, speechLang: 'kn-IN', browserModel: false, questionLang: 'kn',
    note: 'Wispr Flow has no Kodava model yet. Transcribing as Kannada.',
  },
  {
    id: 'beary', label: 'Beary', native: 'ಬ್ಯಾರಿ', group: 'karnataka',
    wisprCodes: ['ml', 'kn'], wisprNative: false, speechLang: 'ml-IN', browserModel: false, questionLang: 'kn',
    note: 'Wispr Flow has no Beary model yet. Transcribing as Malayalam or Kannada, the closest available.',
  },
  {
    id: 'lambani', label: 'Lambani / Banjara', native: 'ಲಂಬಾಣಿ', group: 'karnataka',
    wisprCodes: ['hi', 'kn'], wisprNative: false, speechLang: 'hi-IN', browserModel: false, questionLang: 'kn',
    note: 'Wispr Flow has no Lambani model yet. Transcribing as Hindi or Kannada, the closest available.',
  },

  // ── Other Indian languages supported by Wispr Flow ───────────
  { id: 'en', label: 'English', native: 'English', group: 'india', wisprCodes: ['en'], wisprNative: true, speechLang: 'en-IN', browserModel: true, questionLang: 'en' },
  { id: 'hi', label: 'Hindi', native: 'हिन्दी', group: 'india', wisprCodes: ['hi'], wisprNative: true, speechLang: 'hi-IN', browserModel: true, questionLang: 'hi' },
  {
    id: 'hinglish', label: 'Hinglish', native: 'Hinglish', group: 'india',
    wisprCodes: ['hi', 'en'], wisprNative: true, speechLang: 'hi-IN', browserModel: true, questionLang: 'hi',
  },
  { id: 'bn', label: 'Bengali', native: 'বাংলা', group: 'india', wisprCodes: ['bn'], wisprNative: true, speechLang: 'bn-IN', browserModel: true, questionLang: 'bn' },
  { id: 'ta', label: 'Tamil', native: 'தமிழ்', group: 'india', wisprCodes: ['ta'], wisprNative: true, speechLang: 'ta-IN', browserModel: true, questionLang: 'ta' },
  { id: 'te', label: 'Telugu', native: 'తెలుగు', group: 'india', wisprCodes: ['te'], wisprNative: true, speechLang: 'te-IN', browserModel: true, questionLang: 'te' },
  { id: 'ml', label: 'Malayalam', native: 'മലയാളം', group: 'india', wisprCodes: ['ml'], wisprNative: true, speechLang: 'ml-IN', browserModel: true, questionLang: 'ml' },
  { id: 'mr', label: 'Marathi', native: 'मराठी', group: 'india', wisprCodes: ['mr'], wisprNative: true, speechLang: 'mr-IN', browserModel: true, questionLang: 'mr' },
  { id: 'gu', label: 'Gujarati', native: 'ગુજરાતી', group: 'india', wisprCodes: ['gu'], wisprNative: true, speechLang: 'gu-IN', browserModel: true, questionLang: 'gu' },
  { id: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', group: 'india', wisprCodes: ['pa'], wisprNative: true, speechLang: 'pa-IN', browserModel: true, questionLang: 'pa' },
  {
    id: 'as', label: 'Assamese', native: 'অসমীয়া', group: 'india',
    wisprCodes: ['as'], wisprNative: true, speechLang: 'bn-IN', browserModel: false, questionLang: 'hi',
    note: 'Questions are not translated into Assamese yet, so they are shown in Hindi. Rephrase in Assamese if needed.',
  },
  {
    id: 'sa', label: 'Sanskrit', native: 'संस्कृतम्', group: 'india',
    wisprCodes: ['sa'], wisprNative: true, speechLang: 'hi-IN', browserModel: false, questionLang: 'hi',
    note: 'Questions are shown in Hindi.',
  },
  {
    id: 'sd', label: 'Sindhi', native: 'سنڌي', group: 'india',
    wisprCodes: ['sd'], wisprNative: true, speechLang: 'hi-IN', browserModel: false, questionLang: 'hi',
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

export function getRegion(id?: string): RegionInfo {
  return REGIONS.find((r) => r.id === id) ?? REGIONS[REGIONS.length - 1]
}
