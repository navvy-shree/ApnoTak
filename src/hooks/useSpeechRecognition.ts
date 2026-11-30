import { useCallback, useEffect, useRef, useState } from 'react'

// Minimal types for the browser Web Speech API (Chrome / Edge / Android Chrome).
interface SRAlternative { transcript: string; confidence: number }
interface SRResult { isFinal: boolean; length: number; [i: number]: SRAlternative }
interface SRResultList { length: number; [i: number]: SRResult }
interface SREvent { resultIndex: number; results: SRResultList }
interface SRErrorEvent { error: string }
interface SR {
  lang: string
  interimResults: boolean
  continuous: boolean
  maxAlternatives: number
  onresult: ((e: SREvent) => void) | null
  onerror: ((e: SRErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}
type SRCtor = new () => SR

function getCtor(): SRCtor | undefined {
  if (typeof window === 'undefined') return undefined
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const ERRORS: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked. Allow the mic in the browser address bar.',
  'service-not-allowed': 'Microphone access is blocked. Allow the mic in the browser address bar.',
  'no-speech': "I didn't hear anything. Try again, closer to the patient.",
  'audio-capture': 'No microphone was found.',
  network: 'Speech service needs an internet connection.',
}

export interface FinalSpeech {
  text: string
  /** 0–1, or null when the engine does not report it */
  confidence: number | null
  /** true when the recording was very quiet (Wispr path) */
  quiet?: boolean
  /** language code reported by Wispr Flow, e.g. "kn" */
  detectedLanguage?: string
  /** which engine produced it */
  engine?: 'wispr' | 'browser'
}

export function useSpeechRecognition(lang: string, onFinal: (r: FinalSpeech) => void) {
  const supported = !!getCtor()
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState<string | null>(null)

  const recRef = useRef<SR | null>(null)
  const finalRef = useRef<FinalSpeech | null>(null)
  const onFinalRef = useRef(onFinal)
  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  useEffect(() => () => recRef.current?.abort(), [])

  const start = useCallback(() => {
    const Ctor = getCtor()
    if (!Ctor) return
    recRef.current?.abort()
    const rec = new Ctor()
    rec.lang = lang
    rec.interimResults = true
    rec.continuous = false
    rec.maxAlternatives = 1
    finalRef.current = null
    setInterim('')
    setError(null)

    rec.onresult = (e) => {
      let finalText = ''
      let interimText = ''
      let conf: number | null = null
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]
        if (r.isFinal) {
          finalText += r[0].transcript
          conf = r[0].confidence > 0 ? r[0].confidence : null
        } else {
          interimText += r[0].transcript
        }
      }
      setInterim(finalText + interimText)
      if (finalText) finalRef.current = { text: finalText.trim(), confidence: conf }
    }
    rec.onerror = (e) => {
      if (e.error !== 'aborted') setError(ERRORS[e.error] ?? `Speech error: ${e.error}`)
    }
    rec.onend = () => {
      setListening(false)
      const result = finalRef.current
      if (result && result.text) onFinalRef.current({ ...result, engine: 'browser' })
    }

    recRef.current = rec
    rec.start()
    setListening(true)
  }, [lang])

  const stop = useCallback(() => recRef.current?.stop(), [])

  return { supported, listening, busy: false, elapsed: 0, interim, error, start, stop }
}
