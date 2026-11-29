import type { WarningsState } from '../hooks/useWarnings'

// Picks the note shown under the map. It matters most when loading fails:
// a plain green map must never look like "no warnings" when we don't actually know.
export function warningsMessage(state: WarningsState): string {
  if (state.status === 'loading') {
    return 'Loading weather warnings…'
  }
  if (state.status === 'error') {
    return "We couldn't load the weather warnings, so the map may be missing some."
  }
  if (state.warnings.length === 0) {
    return 'No weather warnings right now.'
  }
  return 'Tap a coloured area for details.'
}
