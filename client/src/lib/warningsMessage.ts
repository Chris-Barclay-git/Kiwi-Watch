import type { WarningsState } from '../hooks/useWarnings'

// Picks the note about the weather warnings. It matters most when loading fails:
// a plain green map must never look like "no warnings" when we don't actually know.
// `hint` is what to say when there are warnings to look at.
export function warningsMessage(state: WarningsState, hint: string): string {
  if (state.status === 'loading') {
    return 'Loading weather warnings…'
  }
  if (state.status === 'error') {
    return "We couldn't load the weather warnings, so the map may be missing some."
  }
  if (state.warnings.length === 0) {
    return 'No weather warnings right now.'
  }
  return hint
}
