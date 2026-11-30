import { useEffect, useState } from 'react'

// The three situations the screen can be in.
export type PolledData<T> =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready'
      data: T
      refreshFailed: boolean // true when the last refresh failed, so this may be old
      updatedAt: Date
    }

// Loads something when the component first appears, then again on a timer.
// `load` must be the same function every time (e.g. one made outside the component).
// While it is null, nothing is loaded.
export function usePolledData<T>(
  load: (() => Promise<T>) | null,
  everyMs: number,
): PolledData<T> {
  const [state, setState] = useState<PolledData<T>>({ status: 'loading' })

  useEffect(() => {
    if (load === null) {
      return
    }
    const loadNow = load

    // If the component goes away before an answer arrives, we ignore the answer.
    let isStillWanted = true

    async function refresh() {
      try {
        const data = await loadNow()
        if (isStillWanted) {
          setState({
            status: 'ready',
            data,
            refreshFailed: false,
            updatedAt: new Date(),
          })
        }
      } catch {
        // If a refresh fails, keep showing what we already have, but say so.
        // Only show the error if we never got anything.
        if (isStillWanted) {
          setState((current) =>
            current.status === 'ready'
              ? { ...current, refreshFailed: true }
              : { status: 'error' },
          )
        }
      }
    }

    refresh()
    const timerId = setInterval(refresh, everyMs)

    // When the component goes away, stop the timer.
    return () => {
      isStillWanted = false
      clearInterval(timerId)
    }
  }, [load, everyMs])

  return state
}
