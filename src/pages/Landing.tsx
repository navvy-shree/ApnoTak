import { Link, useNavigate } from 'react-router-dom'
import OrbMark from '../components/OrbMark'
import ClueScan from '../components/ClueScan'
import ThemeToggle from '../components/ThemeToggle'
import MusicToggle from '../components/MusicToggle'
import { ArrowRight, MicIcon, ShieldIcon } from '../components/Icons'
import { APP_NAME, APP_TAGLINE, TEAM_NAME } from '../config'
import { activeInterview, useCases } from '../store/CaseStore'
import { STATUS_TEXT, useBackendStatus } from '../hooks/useBackendStatus'

const CHIPS = [
  { pos: 'left-1/2 top-0 -translate-x-1/2', label: 'Voice-first' },
  { pos: 'right-0 top-1/2 -translate-y-1/2', label: 'Indian languages' },
  { pos: 'left-1/2 bottom-0 -translate-x-1/2', label: 'Human-verified leads' },
  { pos: 'left-0 top-1/2 -translate-y-1/2', label: 'For hospital staff' },
]

const STEPS = [
  { n: '01', title: 'Ask by voice', body: 'Simple questions are read aloud one at a time. Answers are transcribed by Groq Whisper in the patient’s own language.' },
  { n: '02', title: 'Capture every clue', body: 'Names, places, landmarks and family members are saved with the patient’s exact words.' },
  { n: '03', title: 'Connect interviews', body: 'Clues from different shifts are linked, and contradictions are flagged.' },
  { n: '04', title: 'Suggest, never decide', body: 'Possible leads are explained and marked unverified. Staff make every decision.' },
]

export default function Landing() {
  const { cases, loadDemoCase, startInterview } = useCases()
  const backend = useBackendStatus()
  const navigate = useNavigate()
  const list = Object.values(cases).sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  const openDemo = () => {
    const id = loadDemoCase()
    navigate(`/case/${id}/interview`)
  }

  const continueCase = (id: string) => {
    startInterview(id)
    navigate(`/case/${id}/interview`)
  }

  return (
    <div className="rings-bg min-h-screen">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-8">
        <div className="flex items-center gap-2">
          <OrbMark size={36} />
          <span className="font-display text-lg font-bold">{APP_NAME}</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3 text-sm text-muted">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${backend === 'ready' ? 'bg-mint-200 text-ink' : backend === 'checking' ? 'bg-surface text-muted' : 'bg-warn-bg text-warn'}`}
            title="Speech-to-text status"
          >
            Groq Whisper: {STATUS_TEXT[backend]}
          </span>
          <span className="hidden sm:inline">Build for Bharat · team {TEAM_NAME}</span>
          <MusicToggle />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-8">
        <section className="grid items-center gap-10 py-8 lg:grid-cols-2 lg:py-14">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3 py-1 text-[13px] font-semibold text-sea">
              <MicIcon size={14} /> Voice-first · ಕನ್ನಡ + 18 more languages · powered by Groq Whisper
            </p>
            <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">{APP_NAME}</h1>
            <p className="mt-4 max-w-xl text-2xl font-medium leading-snug text-ink">{APP_TAGLINE}</p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
              Some patients arrive unable to say who they are. They may remember only a village, a temple or a sister’s
              name. {APP_NAME} helps hospital staff collect those pieces by voice, in Kannada, the other languages
              of Karnataka and supported Indian languages, and connect them across interviews.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/new"
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-sea px-6 font-semibold text-white no-underline shadow-sm hover:bg-sea-dark"
              >
                Start a new case <ArrowRight />
              </Link>
              <button
                type="button"
                onClick={openDemo}
                className="inline-flex h-12 cursor-pointer items-center rounded-xl border border-line bg-surface px-6 font-semibold text-ink hover:border-sea"
              >
                Open demo case
              </button>
            </div>

            <p className="mt-6 flex max-w-xl items-start gap-2 text-sm text-muted">
              <ShieldIcon size={18} className="mt-0.5 shrink-0 text-sea" />
              Never identifies a patient and never contacts relatives. Every lead stays unverified until a person checks it.
            </p>
          </div>

          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="absolute inset-10">
              <OrbMark size={440} animated className="h-full w-full" />
            </div>
            <ClueScan />
            {CHIPS.map((c) => (
              <span
                key={c.label}
                className={`absolute ${c.pos} rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold text-ink shadow-sm`}
              >
                {c.label}
              </span>
            ))}
          </div>
        </section>

        <section className="grid gap-4 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-line bg-surface/85 p-5">
              <span className="font-display text-sm font-bold text-sea">{s.n}</span>
              <h2 className="mt-2 font-display text-lg font-bold">{s.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </section>

        {list.length > 0 && (
          <section className="pb-16">
            <h2 className="font-display text-xl font-bold">Your cases</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((c) => {
                const active = activeInterview(c)
                return (
                  <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-4">
                    <div>
                      <p className="font-semibold">Case {c.id}</p>
                      <p className="text-[13px] text-muted">
                        {c.interviews.length} interview{c.interviews.length > 1 ? 's' : ''} · {c.clues.length} clues
                        {c.ward ? ` · ${c.ward}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => continueCase(c.id)}
                      className="h-10 shrink-0 cursor-pointer rounded-lg bg-mint-100 px-4 text-sm font-semibold text-ink hover:bg-mint-200"
                    >
                      {active ? 'Continue' : 'New interview'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </main>
    </div>
  )
}
