import type { SatellitesState } from '../hooks/useSatellites'
import { formatDayAndTime } from './formatDayAndTime'

// The note shared by both space layers when there's nothing to show yet.
function loadingOrError(state: SatellitesState): string | null {
  if (state.status === 'loading') return 'Loading what is in orbit…'
  if (state.status === 'error') return "We couldn't load what is in orbit."
  return null
}

// Picks the note about the satellites: how many are over the map, and how many of the
// others in the sky are shown around its edges.
export function satellitesMessage(
  state: SatellitesState,
  overCount: number,
  nearbyCount: number,
): string {
  const problem = loadingOrError(state)
  if (problem) return problem

  return `${overCount} ${overCount === 1 ? 'satellite' : 'satellites'} over the map, and ${nearbyCount} nearby shown around the edges.`
}

// Picks the note about the internet satellites.
export function internetMessage(
  state: SatellitesState,
  overCount: number,
): string {
  const problem = loadingOrError(state)
  if (problem) return problem

  return `${overCount} internet ${overCount === 1 ? 'satellite' : 'satellites'} over the map, like Starlink.`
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
