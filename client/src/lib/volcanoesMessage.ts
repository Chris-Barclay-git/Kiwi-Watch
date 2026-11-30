import type { VolcanoesState } from '../hooks/useVolcanoes'
import { hasAlert } from './placeVolcanoes'

// Picks the note about the volcanoes.
export function volcanoesMessage(state: VolcanoesState): string {
  if (state.status === 'loading') {
    return 'Loading volcano alert levels…'
  }
  if (state.status === 'error') {
    return "We couldn't load the volcano alert levels."
  }
  if (state.refreshFailed) {
    return "We couldn't refresh the volcano alert levels, so they may be out of date."
  }

  const alertCount = state.data.filter(hasAlert).length
  if (alertCount === 0) {
    return 'No volcano alerts right now.'
  }
  return alertCount === 1
    ? '1 volcano has an alert in place.'
    : `${alertCount} volcanoes have alerts in place.`
}
