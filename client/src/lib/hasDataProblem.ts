import type { PolledData } from '../hooks/usePolledData'

// True when what we're showing may be missing or old.
export function hasDataProblem<T>(state: PolledData<T>): boolean {
  return (
    state.status === 'error' ||
    (state.status === 'ready' && state.refreshFailed)
  )
}
