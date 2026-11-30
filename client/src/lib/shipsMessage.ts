import type { ShipsState } from '../hooks/useShips'

// Picks the note about the ships. `count` is how many are on the map.
export function shipsMessage(state: ShipsState, count: number): string {
  if (state.status === 'loading') {
    return 'Loading ships…'
  }
  if (state.status === 'error') {
    return "We couldn't load the ships."
  }
  if (state.refreshFailed) {
    return "We couldn't refresh the ships, so some may be missing."
  }
  if (count === 0) {
    return 'No ships to show right now.'
  }
  return `${count} ${count === 1 ? 'ship' : 'ships'}. Positions are estimates. Much of the South Island and East Coast has no receivers, so ships there don't show.`
}
