import type { Question } from '../types'

export interface InterviewStep {
  question: Question
  /** Asked when the answer gave no usable clue, instead of guessing */
  followUp: Question
  /** Used by the "Use sample answer" demo button */
  sample: { text: string; confidence: number }
}

// Have a native speaker of each language check this wording before the pilot.
export const INTERVIEW_STEPS: InterviewStep[] = [
  {
    question: {
      id: 'home',
      text: {
        kn: 'ನೀವು ಎಲ್ಲಿ ವಾಸವಾಗಿದ್ದಿರಿ ಅಂತ ನೆನಪಿದೆಯಾ?',
        en: 'Do you remember where you lived?',
        hi: 'क्या आपको याद है आप कहाँ रहते थे?',
        ur: 'کیا آپ کو یاد ہے آپ کہاں رہتے تھے؟',
        te: 'మీరు ఎక్కడ ఉండేవారో గుర్తుందా?',
        mr: 'तुम्ही कुठे राहत होता ते आठवतं का?',
      },
    },
    followUp: {
      id: 'home-fu',
      text: {
        kn: 'ಅದು ಹಳ್ಳಿನಾ, ಪಟ್ಟಣನಾ? ಹತ್ತಿರ ಯಾವ ಊರಿತ್ತು?',
        en: 'Was it a village or a town? Which place was nearby?',
        hi: 'वह गाँव था या शहर? पास में कौन सी जगह थी?',
        ur: 'وہ گاؤں تھا یا شہر؟ قریب میں کون سی جگہ تھی؟',
        te: 'అది పల్లెటూరా, పట్టణమా? దగ్గరలో ఏ ఊరు ఉంది?',
        mr: 'ते गाव होतं की शहर? जवळ कोणतं ठिकाण होतं?',
      },
    },
    sample: { text: 'ಮಂಡ್ಯ… ದೇವಸ್ಥಾನದ ಹತ್ತಿರ ಮನೆ ಇತ್ತು', confidence: 0.82 },
  },
  {
    question: {
      id: 'family',
      text: {
        kn: 'ನಿಮ್ಮ ಮನೆಯವರಲ್ಲಿ ಯಾರಾದರೂ ನೆನಪಿದ್ದಾರಾ?',
        en: 'Can you recall anyone from your family?',
        hi: 'क्या आपको अपने परिवार में से कोई याद है?',
        ur: 'کیا آپ کو اپنے گھر والوں میں سے کوئی یاد ہے؟',
        te: 'మీ కుటుంబంలో ఎవరైనా గుర్తున్నారా?',
        mr: 'तुमच्या घरच्यांपैकी कोणी आठवतं का?',
      },
    },
    followUp: {
      id: 'family-fu',
      text: {
        kn: 'ಅವರ ಹೆಸರು ನೆನಪಿದೆಯಾ?',
        en: 'Do you remember their name?',
        hi: 'क्या आपको उनका नाम याद है?',
        ur: 'کیا آپ کو ان کا نام یاد ہے؟',
        te: 'వాళ్ళ పేరు గుర్తుందా?',
        mr: 'त्यांचं नाव आठवतं का?',
      },
    },
    sample: { text: 'ಅಕ್ಕ ಇದ್ದಾಳೆ… ಹೆಸರು ಲಕ್ಷ್ಮಿ', confidence: 0.54 },
  },
  {
    question: {
      id: 'landmark',
      text: {
        kn: 'ನಿಮ್ಮ ಮನೆ ಹತ್ತಿರ ಏನಾದರೂ ಗುರುತಿನ ಜಾಗ ಇತ್ತಾ?',
        en: 'Was there a place or landmark near your home?',
        hi: 'क्या आपके घर के पास कोई जानी-पहचानी जगह थी?',
        ur: 'کیا آپ کے گھر کے پاس کوئی پہچان کی جگہ تھی؟',
        te: 'మీ ఇంటి దగ్గర ఏదైనా గుర్తున్న ప్రదేశం ఉందా?',
        mr: 'तुमच्या घराजवळ एखादं ओळखीचं ठिकाण होतं का?',
      },
    },
    followUp: {
      id: 'landmark-fu',
      text: {
        kn: 'ದೇವಸ್ಥಾನ, ಶಾಲೆ, ಸಂತೆ ಏನಾದರೂ ಇತ್ತಾ?',
        en: 'Was there a temple, a school or a market?',
        hi: 'क्या वहाँ कोई मंदिर, स्कूल या बाज़ार था?',
        ur: 'کیا وہاں کوئی مسجد، مندر، اسکول یا بازار تھا؟',
        te: 'గుడి, బడి, సంత ఏదైనా ఉందా?',
        mr: 'मंदिर, शाळा किंवा बाजार होता का?',
      },
    },
    sample: { text: 'ದೊಡ್ಡ ಸಂತೆ… ಬಸ್ ಸ್ಟ್ಯಾಂಡ್ ಹತ್ರ', confidence: 0.77 },
  },
  {
    question: {
      id: 'work',
      text: {
        kn: 'ನೀವು ಏನು ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದಿರಿ?',
        en: 'What work did you do?',
        hi: 'आप क्या काम करते थे?',
        ur: 'آپ کیا کام کرتے تھے؟',
        te: 'మీరు ఏం పని చేసేవారు?',
        mr: 'तुम्ही काय काम करत होता?',
      },
    },
    followUp: {
      id: 'work-fu',
      text: {
        kn: 'ಎಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತಿದ್ದಿರಿ?',
        en: 'Where did you work?',
        hi: 'आप कहाँ काम करते थे?',
        ur: 'آپ کہاں کام کرتے تھے؟',
        te: 'ఎక్కడ పని చేసేవారు?',
        mr: 'तुम्ही कुठे काम करत होता?',
      },
    },
    sample: { text: 'ಹೊಲದಲ್ಲಿ ಕೆಲಸ… ಕಬ್ಬು ಬೆಳೆ', confidence: 0.7 },
  },
]
