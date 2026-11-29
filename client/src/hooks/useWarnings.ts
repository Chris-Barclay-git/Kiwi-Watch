import { useEffect, useState } from 'react'
import { activeWarnings } from '../lib/activeWarnings'
import { fetchWarnings } from '../lib/fetchWarnings'
import type { Warning } from '../types/warning'

// The three situations the screen can be in.
export type WarningsState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready'
      warnings: Warning[] // only the ones that haven't ended
      failedCount: number // how many more there are that the server couldn't get
      refreshFailed: boolean // true when the last refresh failed, so these may be old
      updatedAt: Date
    }

const REFRESH_EVERY_MS = 5 * 60_000 // five minutes, the same as the server's cache
const CHECK_FOR_ENDED_EVERY_MS = 60_000 // one minute

// Loads the current weather warnings when the component first appears,
// then asks again every five minutes.
export function useWarnings(): WarningsState {
  const [state, setState] = useState<WarningsState>({ status: 'loading' })

  // The current time, so warnings disappear when they end, even between refreshes.
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(
      () => setNow(new Date()),
      CHECK_FOR_ENDED_EVERY_MS,
    )
    return () => clearInterval(timerId)
  }, [])

  useEffect(() => {
    // If the component goes away before an answer arrives, we ignore the answer.
    let isStillWanted = true

    async function loadWarnings() {
      try {
        const { warnings, failedCount } = await fetchWarnings()
        if (isStillWanted) {
          const updatedAt = new Date()
          setNow(updatedAt)
          setState({
            status: 'ready',
            warnings,
            failedCount,
            refreshFailed: false,
            updatedAt,
          })
        }
      } catch {
        // If a refresh fails, keep showing the warnings we already have, but say so.
        // Only show the error if we never got any.
        if (isStillWanted) {
          setState((current) =>
            current.status === 'ready'
              ? { ...current, refreshFailed: true }
              : { status: 'error' },
          )
        }
      }
    }

    loadWarnings()
    const timerId = setInterval(loadWarnings, REFRESH_EVERY_MS)

    // When the component goes away, stop the timer.
    return () => {
      isStillWanted = false
      clearInterval(timerId)
    }
  }, [])

  if (state.status !== 'ready') {
    return state
  }
  return { ...state, warnings: activeWarnings(state.warnings, now) }
}
