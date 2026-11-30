import { useEffect, useState } from 'react'
import { getBackendStatus, type BackendStatus } from '../api/client'

/** Checks once whether the backend is up and whether the Wispr Flow key is set. */
export function useBackendStatus() {
  const [status, setStatus] = useState<BackendStatus>('checking')
  useEffect(() => {
    let alive = true
    getBackendStatus().then((s) => {
      if (alive) setStatus(s)
    })
    return () => {
      alive = false
    }
  }, [])
  return status
}

export const STATUS_TEXT: Record<BackendStatus, string> = {
  checking: 'checking…',
  ready: 'connected',
  'key-not-set': 'key not set',
  offline: 'server offline',
}
