import { useMusic } from '../hooks/useMusic'

export default function MusicToggle() {
  const { on, toggle } = useMusic()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={on ? 'Turn background music off' : 'Turn background music on'}
      title={on ? 'Music on (pauses while recording)' : 'Background music'}
      className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-surface hover:border-sea ${on ? 'border-sea text-sea' : 'border-line text-ink'}`}
    >
      {on ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18V5l12-2v13" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
          <path d="M3 3l18 18" />
        </svg>
      )}
    </button>
  )
}
