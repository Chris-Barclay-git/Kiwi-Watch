import type { SatellitesState } from '../hooks/useSatellites'
import { formatDayAndTime } from './formatDayAndTime'

// The note shared by both space layers when there's nothing to show yet.
function loadingOrError(state: SatellitesState): string | null {
  if (state.status === 'loading') return 'Loading what is in orbit…'
  if (state.status === 'error') return "We couldn't load what is in orbit."
  return null
}

// Picks the note about the satellites. `count` is how many are over the map.
export function satellitesMessage(
  state: SatellitesState,
  count: number,
): string {
  const problem = loadingOrError(state)
  if (problem) return problem

  if (count === 0) {
    return 'None of the brightest satellites are over the map right now.'
  }
  return `${count} bright ${count === 1 ? 'satellite is' : 'satellites are'} over the map.`
}

// Picks the note about the space station.
export function stationMessage(
  state: SatellitesState,
  isOverMap: boolean,
  nextTime: Date | null,
): string {
  const problem = loadingOrError(state)
  if (problem) return problem

  if (isOverMap) return 'The space station is over the map now!'
  if (nextTime) {
    return `The space station is next over the map: ${formatDayAndTime(nextTime.toISOString())}.`
  }
  return "The space station isn't over the map in the next day."
}
