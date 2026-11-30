import type { TidesState } from '../hooks/useTides'

// Picks the note about the tides. `count` is how many ports are on the map.
export function tidesMessage(state: TidesState, count: number): string {
  if (state.status === 'loading') {
    return 'Loading tides…'
  }
  if (state.status === 'error' || count === 0) {
    return "We couldn't load the tides."
  }

  const missing = state.data.failedCount
  const missingText =
    missing === 0
      ? ''
      : `${missing} ${missing === 1 ? "port couldn't" : "ports couldn't"} be loaded. `

  // Tide tables know nothing about weather or tsunamis, so say so.
  return `${missingText}Tides are predictions, not for navigation. They don't show storm surges or tsunamis.`
}
