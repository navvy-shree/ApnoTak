import type { Clue } from '../types'
import { findContradictions, findLeads } from '../lib/analysis'
import { AlertIcon } from './Icons'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function ClueCard({ clue, isNew }: { clue: Clue; isNew?: boolean }) {
  return (
    <article className="rounded-xl border border-line bg-surface px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">{clue.type}</span>
        <span className="flex gap-1.5">
          {isNew && <span className="rounded-full bg-sea px-2 py-0.5 text-[11px] font-semibold text-white">New</span>}
          <span className="rounded-full bg-warn-bg px-2 py-0.5 text-[11px] font-semibold text-warn">Unverified</span>
        </span>
      </div>
      <p className="mt-1 text-[15px] font-semibold">{clue.value}</p>
      <p className="mt-1 text-[13px] text-muted">
        “{clue.original}” · Interview {clue.interviewNumber} · {formatDate(clue.date)}
      </p>
    </article>
  )
}

export default function CluePanel({ clues, currentInterviewId }: { clues: Clue[]; currentInterviewId?: string }) {
  const contradictions = findContradictions(clues)
  const leads = findLeads(clues)

  return (
    <aside className="flex min-h-0 flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-base font-bold text-on-bg">Clues so far</h2>
        <span className="text-[13px] text-on-bg/80">{clues.length} clues</span>
      </div>

      {contradictions.map((c) => (
        <div key={c.message} role="alert" className="flex gap-2 rounded-xl border border-danger/30 bg-danger-bg px-3.5 py-3 text-[13px] leading-snug text-danger">
          <AlertIcon size={16} className="mt-0.5 shrink-0" />
          <span>
            <b>Contradiction.</b> {c.message}
          </span>
        </div>
      ))}

      <div className="flex max-h-[560px] min-h-0 flex-col gap-2.5 overflow-auto">
        {clues.length === 0 && (
          <p className="rounded-xl border border-dashed border-line bg-surface/90 p-4 text-sm text-muted">
            Nothing saved yet. Confirmed answers will appear here with the patient's exact words.
          </p>
        )}
        {clues.map((c) => (
          <ClueCard key={c.id} clue={c} isNew={c.interviewId === currentInterviewId} />
        ))}
      </div>

      <section className="rounded-xl border border-line bg-surface px-4 py-3.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted">Possible leads</h3>
        {leads.length === 0 ? (
          <p className="mt-1.5 text-sm text-muted">No reliable lead yet. Keep collecting clues.</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-3">
            {leads.map((l) => (
              <li key={l.id}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold">{l.area}</span>
                  <span className="rounded-full bg-mint-100 px-2 py-0.5 text-[11px] font-semibold text-ink">
                    {l.strength === 'moderate' ? 'Moderate match' : 'Weak match'}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] leading-snug text-muted">{l.reasons.join(' · ')}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2.5 text-[11px] text-muted">Unverified. Compared with a fictional reference list. A person must check every lead.</p>
      </section>
    </aside>
  )
}
