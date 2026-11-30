import { MAP_HEIGHT, MAP_WIDTH } from './projection'
import type { Point } from './projection'

// How far in from the edge to stay, so the marker isn't cut off.
const MARGIN = 16

// The spot on the edge of the map you reach by setting off from its middle
// in this direction (degrees clockwise from north).
export function edgeOfMap(degrees: number): Point {
  const radians = (degrees * Math.PI) / 180
  const across = Math.sin(radians)
  const down = -Math.cos(radians) // north is up, and up is a smaller y

  // How far we can go before reaching a side, or the top or bottom.
  const roomAcross = MAP_WIDTH / 2 - MARGIN
  const roomDown = MAP_HEIGHT / 2 - MARGIN
  const distance = Math.min(
    roomAcross / Math.abs(across),
    roomDown / Math.abs(down),
  )

  return {
    x: MAP_WIDTH / 2 + across * distance,
    y: MAP_HEIGHT / 2 + down * distance,
  }
}
