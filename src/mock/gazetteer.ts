import type { ClueType } from '../types'

/**
 * Small keyword list used by the MOCK extractor so the demo works offline.
 * The real backend replaces this with speech-to-text + LLM extraction.
 * All places and areas here are only for the prototype.
 */
export interface GazetteerEntry {
  type: ClueType
  value: string
  aliases: string[]
}

export const GAZETTEER: GazetteerEntry[] = [
  // Places
  { type: 'Place', value: 'Cuddalore', aliases: ['cuddalore', 'கடலூர்'] },
  { type: 'Place', value: 'Villupuram', aliases: ['villupuram', 'விழுப்புரம்'] },
  { type: 'Place', value: 'Panruti', aliases: ['panruti', 'பண்ருட்டி'] },
  { type: 'Place', value: 'Chidambaram', aliases: ['chidambaram', 'சிதம்பரம்'] },
  { type: 'Place', value: 'Puducherry', aliases: ['puducherry', 'pondicherry', 'pondy', 'புதுச்சேரி', 'பாண்டிச்சேரி'] },
  { type: 'Place', value: 'Chennai', aliases: ['chennai', 'madras', 'சென்னை'] },
  { type: 'Place', value: 'Madurai', aliases: ['madurai', 'மதுரை'] },
  { type: 'Place', value: 'Bengaluru', aliases: ['bengaluru', 'bangalore', 'பெங்களூர்'] },

  // Landmarks
  { type: 'Landmark', value: 'Temple', aliases: ['temple', 'கோயில்', 'கோவில்'] },
  { type: 'Landmark', value: 'Church', aliases: ['church', 'சர்ச்', 'தேவாலயம்'] },
  { type: 'Landmark', value: 'Mosque', aliases: ['mosque', 'பள்ளிவாசல்', 'மசூதி'] },
  { type: 'Landmark', value: 'Bus stand', aliases: ['bus stand', 'bus stop', 'பஸ் ஸ்டாண்ட்', 'பேருந்து நிலையம்'] },
  { type: 'Landmark', value: 'Market', aliases: ['market', 'மார்க்கெட்', 'சந்தை'] },
  { type: 'Landmark', value: 'Railway station', aliases: ['railway', 'station', 'ரயில்'] },
  { type: 'Landmark', value: 'River', aliases: ['river', 'ஆறு', 'ஆற்று'] },
  { type: 'Landmark', value: 'School', aliases: ['school', 'பள்ளிக்கூடம்', 'ஸ்கூல்'] },
  { type: 'Landmark', value: 'Beach', aliases: ['beach', 'sea', 'கடற்கரை', 'கடல்'] },

  // Family
  { type: 'Family', value: 'Mother', aliases: ['mother', 'amma', 'அம்மா'] },
  { type: 'Family', value: 'Father', aliases: ['father', 'appa', 'அப்பா'] },
  { type: 'Family', value: 'Elder sister', aliases: ['elder sister', 'akka', 'அக்கா'] },
  { type: 'Family', value: 'Elder brother', aliases: ['elder brother', 'anna', 'அண்ணா', 'அண்ணன்'] },
  { type: 'Family', value: 'Younger brother', aliases: ['younger brother', 'thambi', 'தம்பி'] },
  { type: 'Family', value: 'Younger sister', aliases: ['younger sister', 'thangai', 'தங்கை', 'தங்கச்சி'] },
  { type: 'Family', value: 'Wife', aliases: ['wife', 'மனைவி', 'பொண்டாட்டி'] },
  { type: 'Family', value: 'Husband', aliases: ['husband', 'கணவர்', 'புருஷன்'] },
  { type: 'Family', value: 'Son', aliases: [' son', 'மகன்', 'பையன்'] },
  { type: 'Family', value: 'Daughter', aliases: ['daughter', 'மகள்', 'பொண்ணு'] },

  // Work
  { type: 'Work', value: 'Fishing', aliases: ['fishing', 'fisherman', 'மீன்'] },
  { type: 'Work', value: 'Farming', aliases: ['farming', 'farmer', 'விவசாய', 'வயல்'] },
  { type: 'Work', value: 'Driver', aliases: ['driver', 'டிரைவர்', 'ஓட்டுநர்'] },
  { type: 'Work', value: 'Shop', aliases: ['shop', 'கடை'] },
  { type: 'Work', value: 'Construction', aliases: ['construction', 'கட்டட', 'மேஸ்திரி'] },
]

/** Known Tamil names → English spelling, for display in the demo */
export const NAME_SPELLINGS: Record<string, string> = {
  செல்வி: 'Selvi',
  முருகன்: 'Murugan',
  லட்சுமி: 'Lakshmi',
  ராஜா: 'Raja',
  கண்ணன்: 'Kannan',
  மீனா: 'Meena',
}

/** Full-sentence translations for the demo phrases */
export const PHRASE_TRANSLATIONS: Record<string, string> = {
  'கடலூர்… கோயில் பக்கத்துல தான் வீடு': 'Cuddalore… the house was near the temple',
  'அக்கா இருக்காங்க… பேரு செல்வி': 'I have an elder sister… her name is Selvi',
  'பெரிய மார்க்கெட்… பஸ் ஸ்டாண்ட் கிட்ட': 'A big market… near the bus stand',
  'மீன் பிடிக்கிற வேலை… கடற்கரை பக்கம்': 'Fishing work… near the beach',
  'விழுப்புரம்… பஸ்': 'Villupuram… bus',
}

/** Word list for a rough word-by-word translation when no phrase matches */
export const WORD_TRANSLATIONS: Record<string, string> = {
  வீடு: 'house',
  வீட்டு: 'house',
  பக்கத்துல: 'near',
  பக்கம்: 'near',
  கிட்ட: 'near',
  பெரிய: 'big',
  சின்ன: 'small',
  பேரு: 'name',
  பெயர்: 'name',
  ஊர்: 'town',
  கிராமம்: 'village',
  தெரியாது: "don't know",
  ஞாபகம்: 'remember',
  இல்லை: 'no',
  ஆமா: 'yes',
  வேலை: 'work',
}
