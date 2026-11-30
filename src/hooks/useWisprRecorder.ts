import { useCallback, useEffect, useRef, useState } from 'react'
import { transcribeWithWispr } from '../api/client'
import { blobToWav16kBase64 } from '../lib/wav'
import type { FinalSpeech } from './useSpeechRecognition'

const MAX_SECONDS = 60
const QUIET_RMS = 0.01

/**
 * Records from the mic, converts to 16 kHz WAV and sends it to Wispr Flow
 * through our backend. Same shape as useSpeechRecognition so the UI can switch.
 */
export function useWisprRecorder(languageCodes: string[], dictionary: string[], onFinal: (r: FinalSpeech) => void) {
  const supported =
    typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'

  const [listening, setListening] = useState(false)
  const [busy, setBusy] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const recorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const onFinalRef = useRef(onFinal)
  const optsRef = useRef({ languageCodes, dictionary })
  useEffect(() => {
    onFinalRef.current = onFinal
    optsRef.current = { languageCodes, dictionary }
  }, [onFinal, languageCodes, dictionary])

  const cleanup = useCallback(() => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    timerRef.current = null
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  useEffect(
    () => () => {
      if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
      cleanup()
    },
    [cleanup],
  )

  const handleStop = useCallback(async () => {
    cleanup()
    setListening(false)
    const blob = new Blob(chunksRef.current, { type: recorderRef.current?.mimeType || 'audio/webm' })
    chunksRef.current = []
    if (blob.size === 0) {
      setError("Nothing was recorded. Try again.")
      return
    }
    setBusy(true)
    try {
      const audio = await blobToWav16kBase64(blob)
      if (audio.seconds < 0.4) {
        setError('The recording was too short. Hold the mic a little longer.')
        return
      }
      const res = await transcribeWithWispr({
        audio: audio.base64,
        language: optsRef.current.languageCodes,
        dictionary: optsRef.current.dictionary,
      })
      if (!res.text.trim()) {
        setError("Wispr Flow didn't hear any words. Try again, closer to the patient.")
        return
      }
      onFinalRef.current({
        text: res.text.trim(),
        confidence: null,
        quiet: audio.rms < QUIET_RMS,
        detectedLanguage: res.detectedLanguage,
        engine: 'wispr',
      })
    } catch (e) {
      setError(e instanceof Error ? `Transcription failed: ${e.message}` : 'Transcription failed.')
    } finally {
      setBusy(false)
    }
  }, [cleanup])

  const start = useCallback(async () => {
    if (!supported) return
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      streamRef.current = stream
      const rec = new MediaRecorder(stream)
      chunksRef.current = []
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }
      rec.onstop = () => void handleStop()
      recorderRef.current = rec
      rec.start()
      setListening(true)
      setElapsed(0)
      const startedAt = Date.now()
      timerRef.current = window.setInterval(() => {
        const s = Math.floor((Date.now() - startedAt) / 1000)
        setElapsed(s)
        if (s >= MAX_SECONDS && rec.state === 'recording') rec.stop()
      }, 250)
    } catch (e) {
      cleanup()
      const name = e instanceof DOMException ? e.name : ''
      setError(
        name === 'NotAllowedError'
          ? 'Microphone access is blocked. Allow the mic in the browser address bar.'
          : name === 'NotFoundError'
            ? 'No microphone was found.'
            : 'Could not start the microphone.',
      )
    }
  }, [supported, handleStop, cleanup])

  const stop = useCallback(() => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }, [])

  return { supported, listening, busy, elapsed, interim: '', error, start, stop }
}
