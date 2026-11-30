import type { LatLng } from './nzOutline'
import { NORTH_ISLAND, SOUTH_ISLAND, STEWART_ISLAND } from './nzOutline'
import { projectToMapClamped } from '../lib/projection'
import type { Point } from '../lib/projection'
import { outlineToPath } from '../lib/outlineToPath'

export interface MapIsland {
  name: string // shown as a tooltip
  shape: Point[] // the outline, in map units
  path: string // the same outline as an SVG path
}

function buildIsland(name: string, outline: LatLng[]): MapIsland {
  const shape = outline.map(([latitude, longitude]) =>
    projectToMapClamped(latitude, longitude),
  )
  return { name, shape, path: outlineToPath(outline) }
}

// The islands we draw.
export const ISLANDS: MapIsland[] = [
  buildIsland('North Island', NORTH_ISLAND),
  buildIsland('South Island', SOUTH_ISLAND),
  buildIsland('Stewart Island', STEWART_ISLAND),
]
