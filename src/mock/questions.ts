import type { Question } from '../types'

export interface InterviewStep {
  question: Question
  /** Asked when the answer gave no usable clue, instead of guessing */
  followUp: Question
  /** Used by the "Use sample answer" demo button */
  sample: { text: string; confidence: number }
}

export const INTERVIEW_STEPS: InterviewStep[] = [
  {
    question: {
      id: 'home',
      ta: 'நீங்கள் எங்கே வசித்தீர்கள் என்று நினைவிருக்கிறதா?',
      en: 'Do you remember where you lived?',
    },
    followUp: {
      id: 'home-fu',
      ta: 'அது கிராமமா, நகரமா? அருகில் எந்த ஊர் இருந்தது?',
      en: 'Was it a village or a town? Which place was nearby?',
    },
    sample: { text: 'கடலூர்… கோயில் பக்கத்துல தான் வீடு', confidence: 0.82 },
  },
  {
    question: {
      id: 'family',
      ta: 'உங்கள் குடும்பத்தில் யாரையாவது நினைவிருக்கிறதா?',
      en: 'Can you recall anyone from your family?',
    },
    followUp: {
      id: 'family-fu',
      ta: 'அவர்களின் பெயர் நினைவிருக்கிறதா?',
      en: 'Do you remember their name?',
    },
    sample: { text: 'அக்கா இருக்காங்க… பேரு செல்வி', confidence: 0.54 },
  },
  {
    question: {
      id: 'landmark',
      ta: 'உங்கள் வீட்டுக்கு அருகில் ஏதாவது இடம் இருந்ததா?',
      en: 'Was there a place or landmark near your home?',
    },
    followUp: {
      id: 'landmark-fu',
      ta: 'கோயில், பள்ளி, சந்தை ஏதாவது இருந்ததா?',
      en: 'Was there a temple, a school or a market?',
    },
    sample: { text: 'பெரிய மார்க்கெட்… பஸ் ஸ்டாண்ட் கிட்ட', confidence: 0.77 },
  },
  {
    question: {
      id: 'work',
      ta: 'நீங்கள் என்ன வேலை செய்தீர்கள்?',
      en: 'What work did you do?',
    },
    followUp: {
      id: 'work-fu',
      ta: 'எங்கே வேலை செய்தீர்கள்?',
      en: 'Where did you work?',
    },
    sample: { text: 'மீன் பிடிக்கிற வேலை… கடற்கரை பக்கம்', confidence: 0.7 },
  },
]
