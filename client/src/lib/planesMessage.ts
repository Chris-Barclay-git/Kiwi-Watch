import type { PlanesState } from '../hooks/usePlanes'

// Picks the note about the planes. `count` is how many are on the map.
export function planesMessage(state: PlanesState, count: number): string {
  if (state.status === 'loading') {
    return 'Loading planes…'
  }
  if (state.status === 'error') {
    return "We couldn't load the planes. OpenSky only lets us ask so many times a day."
  }
  if (state.refreshFailed) {
    return "We couldn't refresh the planes, so some may be missing."
  }
  if (count === 0) {
    return 'No planes to show right now.'
  }
  return `${count} ${count === 1 ? 'plane' : 'planes'}. Positions are estimates.`
}
