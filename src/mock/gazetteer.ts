import type { ClueType } from '../types'

/**
 * Small keyword list used by the MOCK extractor so the demo works offline.
 * Covers English, Kannada (including common North Karnataka and coastal
 * words), Hindi, Urdu, Telugu and Marathi spellings.
 * The real backend replaces this with speech-to-text + LLM extraction.
 */
export interface GazetteerEntry {
  type: ClueType
  value: string
  aliases: string[]
}

export const GAZETTEER: GazetteerEntry[] = [
  // Places in Karnataka
  { type: 'Place', value: 'Mandya', aliases: ['mandya', 'ಮಂಡ್ಯ', 'मंड्या', 'మండ్య'] },
  { type: 'Place', value: 'Mysuru', aliases: ['mysuru', 'mysore', 'ಮೈಸೂರು', 'ಮೈಸೂರ್', 'मैसूर', 'میسور', 'మైసూరు'] },
  { type: 'Place', value: 'Maddur', aliases: ['maddur', 'ಮದ್ದೂರು', 'ಮದ್ದೂರ್'] },
  { type: 'Place', value: 'Bengaluru', aliases: ['bengaluru', 'bangalore', 'ಬೆಂಗಳೂರು', 'ಬೆಂಗ್ಳೂರ್', 'बेंगलुरु', 'बंगलौर', 'بنگلور', 'బెంగళూరు'] },
  { type: 'Place', value: 'Hubballi', aliases: ['hubballi', 'hubli', 'ಹುಬ್ಬಳ್ಳಿ', 'हुबली'] },
  { type: 'Place', value: 'Dharwad', aliases: ['dharwad', 'ಧಾರವಾಡ', 'धारवाड'] },
  { type: 'Place', value: 'Belagavi', aliases: ['belagavi', 'belgaum', 'ಬೆಳಗಾವಿ', 'बेळगाव', 'बेलगाम'] },
  { type: 'Place', value: 'Vijayapura', aliases: ['vijayapura', 'bijapur', 'ವಿಜಯಪುರ', 'बीजापुर', 'بیجاپور'] },
  { type: 'Place', value: 'Kalaburagi', aliases: ['kalaburagi', 'gulbarga', 'ಕಲಬುರಗಿ', 'ಗುಲ್ಬರ್ಗಾ', 'गुलबर्गा', 'گلبرگہ'] },
  { type: 'Place', value: 'Bidar', aliases: ['bidar', 'ಬೀದರ್', 'बीदर', 'بیدر'] },
  { type: 'Place', value: 'Raichur', aliases: ['raichur', 'ರಾಯಚೂರು', 'रायचूर', 'రాయచూరు'] },
  { type: 'Place', value: 'Ballari', aliases: ['ballari', 'bellary', 'ಬಳ್ಳಾರಿ', 'బళ్ళారి', 'बेल्लारी'] },
  { type: 'Place', value: 'Mangaluru', aliases: ['mangaluru', 'mangalore', 'ಮಂಗಳೂರು', 'ಕುಡ್ಲ', 'kudla', 'मंगलोर'] },
  { type: 'Place', value: 'Udupi', aliases: ['udupi', 'ಉಡುಪಿ', 'उडुपी'] },
  { type: 'Place', value: 'Kundapura', aliases: ['kundapura', 'kundapur', 'ಕುಂದಾಪುರ'] },
  { type: 'Place', value: 'Shivamogga', aliases: ['shivamogga', 'shimoga', 'ಶಿವಮೊಗ್ಗ'] },
  { type: 'Place', value: 'Hassan', aliases: ['hassan', 'ಹಾಸನ'] },
  { type: 'Place', value: 'Madikeri', aliases: ['madikeri', 'mercara', 'ಮಡಿಕೇರಿ'] },
  { type: 'Place', value: 'Tumakuru', aliases: ['tumakuru', 'tumkur', 'ತುಮಕೂರು'] },
  { type: 'Place', value: 'Kolar', aliases: ['kolar', 'ಕೋಲಾರ', 'కోలారు'] },

  // Landmarks
  { type: 'Landmark', value: 'Temple', aliases: ['temple', 'ದೇವಸ್ಥಾನ', 'ದೇವಾಲಯ', 'ಗುಡಿ', 'मंदिर', 'مندر', 'గుడి', 'దేవాలయం'] },
  { type: 'Landmark', value: 'Mosque', aliases: ['mosque', 'masjid', 'ಮಸೀದಿ', 'ಮಸ್ಜಿದ್', 'मस्जिद', 'مسجد', 'మసీదు'] },
  { type: 'Landmark', value: 'Church', aliases: ['church', 'ಚರ್ಚ್', 'ಇಗರ್ಜಿ', 'चर्च'] },
  { type: 'Landmark', value: 'Dargah', aliases: ['dargah', 'ದರ್ಗಾ', 'दरगाह', 'درگاہ'] },
  { type: 'Landmark', value: 'Bus stand', aliases: ['bus stand', 'bus stop', 'ಬಸ್ ಸ್ಟ್ಯಾಂಡ್', 'ಬಸ್ ಸ್ಟಾಂಡ್', 'ಬಸ್ ನಿಲ್ದಾಣ', 'बस स्टैंड', 'बस स्टँड', 'بس اسٹینڈ', 'బస్ స్టాండ్'] },
  { type: 'Landmark', value: 'Market', aliases: ['market', 'ಮಾರ್ಕೆಟ್', 'ಸಂತೆ', 'ಮಾರುಕಟ್ಟೆ', 'बाज़ार', 'बाजार', 'بازار', 'సంత', 'మార్కెట్'] },
  { type: 'Landmark', value: 'Railway station', aliases: ['railway', 'station', 'ರೈಲು', 'ರೈಲ್ವೆ', 'स्टेशन', 'रेल'] },
  { type: 'Landmark', value: 'River', aliases: ['river', 'ನದಿ', 'ಹೊಳೆ', 'नदी', 'నది'] },
  { type: 'Landmark', value: 'Lake', aliases: ['lake', 'ಕೆರೆ', 'तालाब', 'చెరువు'] },
  { type: 'Landmark', value: 'School', aliases: ['school', 'ಶಾಲೆ', 'ಸ್ಕೂಲ್', 'स्कूल', 'शाळा', 'اسکول', 'బడి'] },
  { type: 'Landmark', value: 'Beach', aliases: ['beach', 'ಸಮುದ್ರ', 'ಕಡಲ', 'समुद्र', 'సముద్రం'] },
  { type: 'Landmark', value: 'Sugar factory', aliases: ['sugar factory', 'ಸಕ್ಕರೆ ಕಾರ್ಖಾನೆ', 'ಶುಗರ್ ಫ್ಯಾಕ್ಟರಿ'] },

  // Family (incl. regional words: avva = mother in North Karnataka)
  { type: 'Family', value: 'Mother', aliases: ['mother', 'ಅಮ್ಮ', 'ಅವ್ವ', 'ತಾಯಿ', 'माँ', 'मां', 'आई', 'امی', 'అమ్మ'] },
  { type: 'Family', value: 'Father', aliases: ['father', 'ಅಪ್ಪ', 'ಅಪ್ಪಾಜಿ', 'ತಂದೆ', 'पिता', 'पापा', 'बाबा', 'ابا', 'నాన్న'] },
  { type: 'Family', value: 'Elder sister', aliases: ['elder sister', 'ಅಕ್ಕ', 'दीदी', 'ताई', 'باجی', 'అక్క'] },
  { type: 'Family', value: 'Elder brother', aliases: ['elder brother', 'ಅಣ್ಣ', 'भैया', 'भाई', 'दादा', 'بھائی', 'అన్న'] },
  { type: 'Family', value: 'Younger brother', aliases: ['younger brother', 'ತಮ್ಮ', 'తమ్ముడు'] },
  { type: 'Family', value: 'Younger sister', aliases: ['younger sister', 'ತಂಗಿ', 'చెల్లి'] },
  { type: 'Family', value: 'Wife', aliases: ['wife', 'ಹೆಂಡತಿ', 'ಹೆಂಡ್ತಿ', 'पत्नी', 'बीवी', 'बायको', 'بیوی', 'భార్య'] },
  { type: 'Family', value: 'Husband', aliases: ['husband', 'ಗಂಡ', 'पति', 'नवरा', 'شوہر', 'భర్త'] },
  { type: 'Family', value: 'Son', aliases: [' son', 'ಮಗ ', 'ಮಗನ', 'बेटा', 'मुलगा', 'بیٹا', 'కొడుకు'] },
  { type: 'Family', value: 'Daughter', aliases: ['daughter', 'ಮಗಳು', 'ಮಗಳ', 'बेटी', 'मुलगी', 'بیٹی', 'కూతురు'] },

  // Work
  { type: 'Work', value: 'Farming', aliases: ['farming', 'farmer', 'ಹೊಲ', 'ಗದ್ದೆ', 'ವ್ಯವಸಾಯ', 'ಕೃಷಿ', 'ಕಬ್ಬು', 'खेती', 'शेती', 'کھیتی', 'వ్యవసాయం'] },
  { type: 'Work', value: 'Fishing', aliases: ['fishing', 'fisherman', 'ಮೀನು', 'मछली', 'मासे', 'చేప'] },
  { type: 'Work', value: 'Driver', aliases: ['driver', 'ಡ್ರೈವರ್', 'ड्राइवर', 'ڈرائیور'] },
  { type: 'Work', value: 'Shop', aliases: ['shop', 'ಅಂಗಡಿ', 'दुकान', 'دکان', 'అంగడి', 'దుకాణం'] },
  { type: 'Work', value: 'Construction', aliases: ['construction', 'ಗಾರೆ', 'ಮೇಸ್ತ್ರಿ', 'मिस्त्री', 'मज़दूरी'] },
  { type: 'Work', value: 'Silk / sericulture', aliases: ['silk', 'ರೇಷ್ಮೆ', 'रेशम'] },
  { type: 'Work', value: 'Weaving', aliases: ['weaving', 'weaver', 'ನೇಯ್ಗೆ', 'ಮಗ್ಗ', 'बुनाई'] },
]

/** Known names → English spelling, for display in the demo */
export const NAME_SPELLINGS: Record<string, string> = {
  ಲಕ್ಷ್ಮಿ: 'Lakshmi',
  ಮಂಜುನಾಥ: 'Manjunath',
  ಬಸವರಾಜ: 'Basavaraj',
  ಯಲ್ಲಮ್ಮ: 'Yellamma',
  ಶಿವಪ್ಪ: 'Shivappa',
  ಗೀತಾ: 'Geetha',
  ರಾಮು: 'Ramu',
  सलमा: 'Salma',
  रमेश: 'Ramesh',
}

/** Full-sentence translations for the demo phrases */
export const PHRASE_TRANSLATIONS: Record<string, string> = {
  'ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು': 'Mandya… the house was near the temple',
  'ಅಕ್ಕ ಇದ್ದಾಳೆ… ಹೆಸರು ಲಕ್ಷ್ಮಿ': 'I have an elder sister… her name is Lakshmi',
  'ದೊಡ್ಡ ಸಂತೆ… ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ರ': 'A big market… near the bus stand',
  'ಹೊಲದಲ್ಲಿ ಕೆಲಸ… ಕಬ್ಬು ಬೆಳೆ': 'Work in the fields… growing sugarcane',
  'ಮೈಸೂರು… ಬಸ್': 'Mysuru… bus',
}

/** Word list for a rough word-by-word translation when no phrase matches */
export const WORD_TRANSLATIONS: Record<string, string> = {
  ಮನೆ: 'house',
  ಹತ್ತಿರ: 'near',
  ಹತ್ರ: 'near',
  ಪಕ್ಕ: 'next to',
  ದೊಡ್ಡ: 'big',
  ಸಣ್ಣ: 'small',
  ಹೆಸರು: 'name',
  ಊರು: 'town',
  ಊರ್: 'town',
  ಹಳ್ಳಿ: 'village',
  ಗೊತ್ತಿಲ್ಲ: "don't know",
  ನೆನಪಿಲ್ಲ: "don't remember",
  ನೆನಪು: 'remember',
  ಇಲ್ಲ: 'no',
  ಹೌದು: 'yes',
  ಕೆಲಸ: 'work',
  ಇತ್ತು: 'was',
  ಇದ್ದಾಳೆ: 'is there (she)',
  ಇದ್ದಾನೆ: 'is there (he)',
  घर: 'house',
  पास: 'near',
  नाम: 'name',
  गाँव: 'village',
  गाव: 'village',
  काम: 'work',
  पता: 'know',
  नहीं: 'no',
}
