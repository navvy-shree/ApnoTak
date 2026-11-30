import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import AppHeader from '../components/AppHeader'
import CluePanel from '../components/CluePanel'
import { AlertIcon, KeyboardIcon, MicIcon, SpeakerIcon, StopIcon } from '../components/Icons'
import { DEFAULT_STT_ENGINE, processAnswer, USE_MOCK, type SttEngine } from '../api/client'
import { useWisprRecorder } from '../hooks/useWisprRecorder'
import { STATUS_TEXT, useBackendStatus } from '../hooks/useBackendStatus'
import { useDuckMusic } from '../hooks/useMusic'
import { GAZETTEER, NAME_SPELLINGS } from '../mock/gazetteer'
import { useSpeak } from '../hooks/useSpeak'
import { useSpeechRecognition, type FinalSpeech } from '../hooks/useSpeechRecognition'
import { INTERVIEW_STEPS } from '../mock/questions'
import { activeInterview, useCases } from '../store/CaseStore'
import { getLanguage, getRegion, isRtl, QUESTION_LANG_LABEL, QUESTION_LANG_NAME, QUESTION_LANG_SPEECH, type QuestionLang } from '../lib/languages'
import type { ProcessResult } from '../types'

type Phase = 'ready' | 'processing' | 'review' | 'done'

const LOW_CONFIDENCE = 0.6

function langName(code: string) {
  try {
    return new Intl.DisplayNames(['en'], { type: 'language' }).of(code) ?? code
  } catch {
    return code
  }
}

export default function Interview() {
  const { caseId = '' } = useParams()
  const { cases, saveClues, endInterview, startInterview } = useCases()
  const patientCase = cases[caseId]

  const langInfo = getLanguage(patientCase?.language ?? 'kn')
  const patientQL = langInfo.questionLang
  const [lang, setLang] = useState<QuestionLang>(patientQL)
  const [stepIndex, setStepIndex] = useState(0)
  const [followUp, setFollowUp] = useState(false)
  const [phase, setPhase] = useState<Phase>('ready')
  const [result, setResult] = useState<ProcessResult | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [showTyped, setShowTyped] = useState(false)
  const [autoRead, setAutoRead] = useState(true)

  const tts = useSpeak()
  const ttsLang = QUESTION_LANG_SPEECH[lang]
  const recLang = lang === 'en' ? 'en-IN' : langInfo.speechLang
  const [chosenEngine, setEngine] = useState<SttEngine>(DEFAULT_STT_ENGINE)
  const backend = useBackendStatus()
  const wisprAvailable = backend === 'ready'
  // No key or no server: fall back to browser speech so the demo keeps working
  const engine: SttEngine = chosenEngine === 'wispr' && (backend === 'key-not-set' || backend === 'offline') ? 'browser' : chosenEngine
  const [speechMeta, setSpeechMeta] = useState<{ quiet: boolean; detected?: string; engine: SttEngine | 'typed' } | null>(null)
  const wisprCodes = useMemo(() => (lang === 'en' ? ['en'] : langInfo.wisprCodes), [lang, langInfo])
  // Place names and other uncommon words, so Wispr Flow spells them correctly
  const dictionary = useMemo(
    () => [
      ...new Set([
        ...GAZETTEER.filter((g) => g.type === 'Place').flatMap((g) => [g.value, ...g.aliases.filter((a) => /[\u0900-\u0DFF\u0600-\u06FF]/.test(a))]),
        ...Object.values(NAME_SPELLINGS),
      ]),
    ],
    [],
  )

  const step = INTERVIEW_STEPS[Math.min(stepIndex, INTERVIEW_STEPS.length - 1)]
  const question = followUp ? step.followUp : step.question
  const primary = question.text[lang]
  const secondaryLang: QuestionLang | null = lang === 'en' ? (patientQL === 'en' ? null : patientQL) : 'en'
  const secondary = secondaryLang ? question.text[secondaryLang] : null
  const langOptions = [...new Set<QuestionLang>([patientQL, 'en'])]

  const handleFinal = useCallback(
    async (speech: FinalSpeech) => {
      if (!patientCase) return
      const interview = activeInterview(patientCase)
      setPhase('processing')
      setNote(null)
      setSpeechMeta({ quiet: !!speech.quiet, detected: speech.detectedLanguage, engine: speech.engine ?? 'typed' })
      try {
        const r = await processAnswer({
          caseId: patientCase.id,
          interviewId: interview?.id ?? '',
          questionId: question.id,
          text: speech.text,
          language: patientCase.language,
          region: patientCase.region,
          confidence: speech.confidence,
        })
        setResult(r)
        setPhase('review')
      } catch (e) {
        setNote(e instanceof Error ? `Could not process the answer: ${e.message}` : 'Could not process the answer.')
        setPhase('ready')
      }
    },
    [patientCase, question.id],
  )

  const browserRec = useSpeechRecognition(recLang, handleFinal)
  const wisprRec = useWisprRecorder(wisprCodes, dictionary, handleFinal)
  const rec = engine === 'wispr' ? wisprRec : browserRec
  // Keep music out of recordings and away from the read-aloud voice
  useDuckMusic('recording', browserRec.listening || wisprRec.listening)
  useDuckMusic('read-aloud', tts.speaking)

  // Read each new question aloud (browsers may block this until the first tap).
  useEffect(() => {
    if (autoRead && phase === 'ready' && tts.supported) tts.speak(primary, ttsLang)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primary, autoRead])

  if (!patientCase) {
    return (
      <div className="app-bg min-h-screen">
        <AppHeader />
        <main className="mx-auto max-w-xl px-6 py-16 text-center">
          <h1 className="font-display text-2xl font-bold text-on-bg">Case not found</h1>
          <p className="mt-2 text-on-bg/80">It may have been created in another browser.</p>
          <Link to="/" className="mt-6 inline-block font-semibold text-on-bg underline">Back to home</Link>
        </main>
      </div>
    )
  }

  const interview = activeInterview(patientCase)
  const listening = rec.listening
  const conf = result?.confidence ?? null
  const lowConf = (conf !== null && conf < LOW_CONFIDENCE) || !!speechMeta?.quiet
  const confPct = conf === null ? null : Math.round(conf * 100)

  const resetTurn = () => {
    setResult(null)
    setPhase('ready')
    setTyped('')
  }

  const advance = () => {
    setFollowUp(false)
    resetTurn()
    if (stepIndex + 1 >= INTERVIEW_STEPS.length) {
      endInterview(patientCase.id)
      setPhase('done')
    } else {
      setStepIndex(stepIndex + 1)
    }
  }

  const onMic = () => {
    if (listening) {
      rec.stop()
      return
    }
    if (rec.busy) return
    tts.cancel()
    setNote(null)
    setResult(null)
    rec.start()
  }

  const onConfirm = () => {
    if (!result) return
    saveClues(patientCase.id, result.clues, {
      original: result.original,
      translation: result.translation,
      confidence: result.confidence,
    })
    setNote(`Saved ${result.clues.length} clue${result.clues.length > 1 ? 's' : ''} as unverified.`)
    advance()
  }

  const onReject = () => {
    setNote('Not saved. Ask the question again or rephrase it.')
    resetTurn()
  }

  const onTypedSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (typed.trim()) handleFinal({ text: typed.trim(), confidence: null })
  }

  const finish = () => {
    browserRec.stop()
    wisprRec.stop()
    tts.cancel()
    endInterview(patientCase.id)
    setPhase('done')
  }

  const beginNewInterview = () => {
    startInterview(patientCase.id)
    setStepIndex(0)
    setFollowUp(false)
    setNote(null)
    resetTurn()
  }

  const mmss = `${Math.floor(rec.elapsed / 60)}:${String(rec.elapsed % 60).padStart(2, '0')}`
  const micLabel = listening
    ? engine === 'wispr'
      ? `Recording ${mmss} · tap to stop`
      : 'Listening… tap to stop'
    : rec.busy
      ? 'Transcribing with Wispr Flow…'
      : phase === 'processing'
      ? 'Finding clues…'
      : phase === 'review'
        ? 'Answer captured'
        : 'Tap the mic, then let the patient answer'

  return (
    <div className="app-bg min-h-screen">
      <AppHeader>
        <span className="text-sm text-muted">
          Case <b className="text-ink">{patientCase.id}</b>
          {interview ? ` · Interview ${interview.number}` : ''}
          {patientCase.ward ? ` · ${patientCase.ward}` : ''}
          {` · ${langInfo.label}`}
          {patientCase.region !== 'unknown' ? `, ${getRegion(patientCase.region).label}` : ''}
        </span>
        <div role="group" aria-label="Question language" className="flex rounded-full bg-mint-100 p-1">
          {langOptions.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLang(l)}
              aria-pressed={lang === l}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${lang === l ? 'bg-sea text-white' : 'text-muted'}`}
            >
              {QUESTION_LANG_LABEL[l]}
            </button>
          ))}
        </div>
        <span className="rounded-full bg-mint-100 px-2.5 py-1 text-xs font-semibold text-ink">Consent recorded</span>
        {interview && phase !== 'done' && (
          <button type="button" onClick={finish} className="cursor-pointer rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:border-sea">
            End interview
          </button>
        )}
      </AppHeader>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="flex flex-col gap-4">
          {!interview || phase === 'done' ? (
            <div className="rounded-2xl border border-line bg-surface p-7">
              <h1 className="font-display text-2xl font-bold">
                {phase === 'done' ? 'Interview complete' : 'No interview in progress'}
              </h1>
              <p className="mt-2 text-muted">
                {patientCase.clues.length} clues saved for this case, all unverified. The next shift can continue from here.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                {(!interview || phase === 'done') && (
                  <button type="button" onClick={beginNewInterview} className="h-11 cursor-pointer rounded-xl bg-sea px-5 font-semibold text-white hover:bg-sea-dark">
                    Start another interview
                  </button>
                )}
                <Link to="/" className="inline-flex h-11 items-center rounded-xl border border-line bg-surface px-5 font-semibold text-ink no-underline hover:border-sea">
                  Back to cases
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Question */}
              <div className="rounded-2xl border border-line bg-surface px-6 py-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {followUp ? 'Follow-up question' : `Question ${stepIndex + 1} of ${INTERVIEW_STEPS.length}`}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-1.5 text-xs text-muted">
                      <input type="checkbox" checked={autoRead} onChange={(e) => setAutoRead(e.target.checked)} className="accent-sea" />
                      Read aloud automatically
                    </label>
                    {tts.supported && (
                      <button
                        type="button"
                        onClick={() => tts.speak(primary, ttsLang)}
                        aria-label="Read question aloud"
                        className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-mint-100 px-3 text-sm font-semibold text-ink hover:bg-mint-200"
                      >
                        <SpeakerIcon size={16} /> {tts.speaking ? 'Speaking…' : 'Read aloud'}
                      </button>
                    )}
                  </div>
                </div>
                <p dir={isRtl(lang) ? 'rtl' : 'ltr'} className="mt-2 text-2xl font-semibold leading-snug sm:text-[26px]">{primary}</p>
                {secondary && secondaryLang && (
                  <p dir={isRtl(secondaryLang) ? 'rtl' : 'ltr'} className="mt-1.5 text-[15px] text-muted">{secondary}</p>
                )}
                {tts.supported && lang !== 'en' && !tts.hasVoiceFor(ttsLang) && (
                  <p className="mt-2 text-xs text-warn">
                    No {QUESTION_LANG_NAME[lang]} voice is installed on this device, so read-aloud may use another voice.
                  </p>
                )}
                {langInfo.note && lang !== 'en' && (
                  <p className={`mt-2 rounded-lg px-3 py-2 text-xs ${langInfo.wisprNative ? 'bg-mint-50 text-muted' : 'bg-warn-bg text-warn'}`}>
                    {langInfo.note}
                    {!langInfo.wisprNative && ' Ask in Kannada if the patient understands it, or use “Type instead”.'}
                  </p>
                )}
              </div>

              {/* Mic */}
              <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onMic}
                  disabled={!rec.supported || phase === 'processing' || rec.busy}
                  aria-label={listening ? 'Stop listening' : 'Start listening'}
                  className={`flex h-[88px] w-[88px] shrink-0 cursor-pointer items-center justify-center rounded-full text-white disabled:cursor-not-allowed disabled:opacity-40 ${listening ? 'mic-live bg-live' : 'bg-sea hover:bg-sea-dark'}`}
                >
                  {listening ? <StopIcon size={30} /> : <MicIcon size={34} />}
                </button>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <p className="text-lg font-semibold">{micLabel}</p>
                  {listening && (
                    <div className="wave flex h-6 items-center gap-1" aria-hidden="true">
                      <span /><span /><span /><span /><span />
                    </div>
                  )}
                  {listening && rec.interim && <p className="text-base text-ink">{rec.interim}</p>}
                  {!listening && phase === 'ready' && !note && !rec.error && (
                    <p className="text-sm text-muted">
                      Listening for {lang === 'en' ? 'English' : langInfo.label}
                      {engine === 'wispr' ? ' with Wispr Flow' : ' with browser speech'}. Mixed speech and regional accents are fine.
                    </p>
                  )}
                  {note && <p className="text-sm font-semibold text-sea">{note}</p>}
                  {rec.error && !listening && (
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-danger"><AlertIcon size={16} /> {rec.error}</p>
                  )}
                  {!rec.supported && (
                    <p className="text-sm text-warn">
                      {engine === 'wispr'
                        ? 'This browser can’t record audio. Try Chrome or Edge, or type the answer below.'
                        : 'Browser speech isn’t available here. Switch to Wispr Flow, use Chrome, or type the answer below.'}
                    </p>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div role="group" aria-label="Speech engine" className="flex rounded-lg bg-mint-100 p-0.5 text-xs font-semibold">
                      {(['wispr', 'browser'] as const).map((e) => (
                        <button
                          key={e}
                          type="button"
                          disabled={listening || rec.busy || (e === 'wispr' && !wisprAvailable)}
                          onClick={() => setEngine(e)}
                          aria-pressed={engine === e}
                          className={`cursor-pointer rounded-md px-2.5 py-1.5 disabled:cursor-not-allowed ${engine === e ? 'bg-surface text-ink shadow-sm' : 'text-muted'}`}
                        >
                          {e === 'wispr'
                            ? `Wispr Flow${backend === 'ready' ? '' : ` · ${STATUS_TEXT[backend]}`}`
                            : 'Browser speech'}
                        </button>
                      ))}
                    </div>
                    <button type="button" onClick={() => setShowTyped(!showTyped)} className="flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-sea">
                      <KeyboardIcon size={16} /> {showTyped ? 'Hide typing' : 'Type instead'}
                    </button>
                    {USE_MOCK && phase === 'ready' && !listening && (
                      <button
                        type="button"
                        onClick={() => handleFinal({ ...step.sample })}
                        className="cursor-pointer text-sm font-semibold text-muted underline decoration-dotted underline-offset-4"
                      >
                        Use sample answer (demo)
                      </button>
                    )}
                  </div>
                  {showTyped && (
                    <form onSubmit={onTypedSubmit} className="mt-1 flex gap-2">
                      <label className="sr-only" htmlFor="typed-answer">What the patient said</label>
                      <input
                        id="typed-answer"
                        value={typed}
                        onChange={(e) => setTyped(e.target.value)}
                        placeholder="Type what the patient said…"
                        className="h-11 min-w-0 flex-1 rounded-lg border border-line px-3 outline-none focus:border-sea focus:ring-2 focus:ring-sea/20"
                      />
                      <button type="submit" className="h-11 cursor-pointer rounded-lg bg-sea px-4 text-sm font-semibold text-white">Add</button>
                    </form>
                  )}
                </div>
              </div>

              {/* Transcript + confirmation */}
              {phase === 'review' && result && (
                <>
                  <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface px-6 py-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Patient said</h3>
                        <p className="mt-1.5 text-lg leading-relaxed">{result.original}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                          English {result.translationIsRough && <span className="normal-case tracking-normal">(rough, demo)</span>}
                        </h3>
                        <p className="mt-1.5 text-lg leading-relaxed">{result.translation}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-[13px] text-muted">
                        {speechMeta?.engine === 'wispr'
                          ? `Transcribed by Wispr Flow${speechMeta.detected ? ` · detected: ${langName(speechMeta.detected)}` : ''}`
                          : speechMeta?.engine === 'browser'
                            ? 'Browser speech · confidence'
                            : 'Typed or sample answer'}
                      </span>
                      {confPct === null ? null : (
                        <>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-mint-100">
                            <div className={`h-1.5 ${lowConf ? 'bg-warn' : 'bg-sea'}`} style={{ width: `${confPct}%` }} />
                          </div>
                          <span className="text-[13px] font-semibold">{confPct}%</span>
                        </>
                      )}
                    </div>
                    {lowConf && (
                      <p className="flex items-center gap-2 rounded-lg bg-warn-bg px-3 py-2.5 text-sm text-warn">
                        <AlertIcon size={16} /> The audio was unclear. Check the transcript, or ask the question again.
                      </p>
                    )}
                  </div>

                  {result.understood ? (
                    <div className="flex flex-col gap-4 rounded-2xl border border-sea/30 bg-sea-50 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-[17px] leading-relaxed">
                        I understood <b>{result.understood}</b>. Is that correct?
                      </p>
                      <div className="flex shrink-0 gap-2.5">
                        <button type="button" onClick={onReject} className="h-11 cursor-pointer rounded-xl border border-line bg-surface px-4 font-semibold hover:border-sea">
                          No, ask again
                        </button>
                        <button type="button" onClick={onConfirm} className="h-11 cursor-pointer rounded-xl bg-sea px-4 font-semibold text-white hover:bg-sea-dark">
                          Yes, save clue
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface px-6 py-5">
                      <p className="text-[17px]">I couldn’t find a name, place or family member in that answer.</p>
                      <div className="flex flex-wrap gap-2.5">
                        {!followUp && (
                          <button
                            type="button"
                            onClick={() => {
                              setFollowUp(true)
                              setNote(null)
                              resetTurn()
                            }}
                            className="h-11 cursor-pointer rounded-xl bg-sea px-4 font-semibold text-white hover:bg-sea-dark"
                          >
                            Ask a follow-up: “{step.followUp.text[lang]}”
                          </button>
                        )}
                        <button type="button" onClick={advance} className="h-11 cursor-pointer rounded-xl border border-line bg-surface px-4 font-semibold hover:border-sea">
                          Next question
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

        <CluePanel clues={patientCase.clues} currentInterviewId={interview?.id} />
      </main>
    </div>
  )
}
