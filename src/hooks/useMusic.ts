import { useEffect, useSyncExternalStore } from 'react'
import { ambient } from '../lib/ambient'

/** On/off state of the ambient music, shared across pages. */
export function useMusic() {
  const on = useSyncExternalStore(
    (cb) => ambient.subscribe(cb),
    () => ambient.on,
  )
  return { on, toggle: () => ambient.toggle() }
}

/** Fade the music down while `active` is true (e.g. while recording). */
export function useDuckMusic(reason: string, active: boolean) {
  useEffect(() => {
    ambient.duck(reason, active)
    return () => ambient.duck(reason, false)
  }, [reason, active])
}
