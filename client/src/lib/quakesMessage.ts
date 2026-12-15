import type { QuakesState } from '../hooks/useQuakes'

// Picks the note about the quakes on the map.
// `count` is how many "Biggest lately" quakes there are, and `offMapCount` how many of
// those are too far away to draw.
export function quakesMessage(
  state: QuakesState,
  count: number,
  offMapCount: number,
): string {
  if (state.status === 'loading') {
    return 'Loading quakes…'
  }
  if (state.status === 'error') {
    return "We couldn't load the quakes."
  }
  if (count === 0) {
    return 'No quakes of magnitude 4.5 or more in the last week.'
  }

  const counted = `${count} ${count === 1 ? 'quake' : 'quakes'} of magnitude 4.5 or more in the last week.`
  if (offMapCount === 0) {
    return counted
  }
  return `${counted} ${offMapCount} ${offMapCount === 1 ? 'is' : 'are'} off the map.`
}
