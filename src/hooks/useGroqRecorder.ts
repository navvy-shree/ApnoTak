import { useCallback, useEffect, useRef, useState } from 'react'
import { transcribeWithGroq } from '../api/client'
import type { FinalSpeech } from '../types'
import { blobToWav16kBase64 } from '../lib/wav'

const MAX_SECONDS = 60
const QUIET_RMS = 0.01

/** Records microphone audio, converts it to WAV, then transcribes through the backend. */
export function useGroqRecorder(
  languageCodes: string[],
  dictionary: string[],
  onFinal: (result: FinalSpeech) => void,
) {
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
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    streamRef.current?.getTracks().forEach((track) => track.stop())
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
      setError('No audio was recorded. Check the microphone and try again.')
      return
    }

    setBusy(true)
    setError(null)
    try {
      const audio = await blobToWav16kBase64(blob)
      if (audio.seconds < 0.4) {
        setError('The recording was too short. Hold the mic a little longer.')
        return
      }
      const response = await transcribeWithGroq({
        audio: audio.base64,
        language: optsRef.current.languageCodes,
        dictionary: optsRef.current.dictionary,
      })
      if (!response.text.trim()) {
        setError('Groq Whisper did not detect any words. Try again closer to the patient.')
        return
      }
      onFinalRef.current({
        text: response.text.trim(),
        confidence: null,
        quiet: audio.rms < QUIET_RMS,
        detectedLanguage: response.detectedLanguage,
        source: 'groq',
      })
    } catch (cause) {
      setError(cause instanceof Error ? `Transcription failed: ${cause.message}` : 'Transcription failed. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [cleanup])

  const start = useCallback(async () => {
    if (!supported) {
      setError('Audio recording is not supported in this browser. Type the answer instead.')
      return
    }
    setError(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      })
      streamRef.current = stream
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data)
      }
      recorder.onstop = () => void handleStop()
      recorderRef.current = recorder
      recorder.start()
      setListening(true)
      setElapsed(0)
      const startedAt = Date.now()
      timerRef.current = window.setInterval(() => {
        const seconds = Math.floor((Date.now() - startedAt) / 1000)
        setElapsed(seconds)
        if (seconds >= MAX_SECONDS && recorder.state === 'recording') recorder.stop()
      }, 250)
    } catch (cause) {
      cleanup()
      const name = cause instanceof DOMException ? cause.name : ''
      setError(
        name === 'NotAllowedError'
          ? 'Microphone access is blocked. Allow microphone access in the browser settings.'
          : name === 'NotFoundError'
            ? 'No microphone was found. Connect a microphone or type the answer instead.'
            : 'Could not start microphone recording. Check the microphone and try again.',
      )
    }
  }, [supported, handleStop, cleanup])

  const stop = useCallback(() => {
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop()
  }, [])

  return { supported, listening, busy, elapsed, interim: '', error, start, stop }
}
