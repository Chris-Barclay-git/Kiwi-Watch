import { ISLANDS } from '../data/islands'
import { isPointInPolygon } from './pointInPolygon'
import type { Point } from './projection'

// The name of the island at this spot on the map, or null if it's in the sea.
// Markers on an island are drawn inside it, so they hop with it on hover.
export function islandAtPoint(point: Point): string | null {
  const island = ISLANDS.find(({ shape }) => isPointInPolygon(point, shape))
  return island?.name ?? null
}
