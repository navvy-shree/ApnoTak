import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import CompassMark from './CompassMark'
import { APP_NAME } from '../config'
import ThemeToggle from './ThemeToggle'

export default function AppHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-surface/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-ink no-underline">
          <CompassMark size={34} animated={false} />
          <span className="font-display text-lg font-bold">{APP_NAME}</span>
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
