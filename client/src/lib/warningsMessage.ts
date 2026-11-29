import type { WarningsState } from '../hooks/useWarnings'

// Picks the note about the weather warnings. It matters most when loading fails:
// a plain green map must never look like "no warnings" when we don't actually know.
// `hint` is what to say when there are warnings to look at.
export function warningsMessage(state: WarningsState, hint: string): string {
  if (state.status === 'loading') {
    return 'Loading weather warnings…'
  }
  if (state.status === 'error') {
    return "We couldn't load the weather warnings, so some may be missing."
  }
  if (state.refreshFailed) {
    return "We couldn't refresh the weather warnings, so these may be out of date."
  }
  if (state.failedCount === 1) {
    return "1 warning couldn't be loaded, so it isn't shown here."
  }
  if (state.failedCount > 1) {
    return `${state.failedCount} warnings couldn't be loaded, so they aren't shown here.`
  }
  if (state.warnings.length === 0) {
    return 'No weather warnings right now.'
  }
  return hint
}

// True when some or all of the warnings may be missing or old.
export function hasWarningsProblem(state: WarningsState): boolean {
  return (
    state.status === 'error' ||
    (state.status === 'ready' && (state.refreshFailed || state.failedCount > 0))
  )
}
