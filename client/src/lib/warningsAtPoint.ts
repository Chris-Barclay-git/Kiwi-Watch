import type { Warning } from '../types/warning'
import { compareWorstFirst } from './compareWarnings'
import { isPointInPolygon } from './pointInPolygon'
import { projectToMapClamped } from './projection'
import type { Point } from './projection'

// Every warning that covers this point on the map, worst first.
// A warning with several areas is listed once, even if more than one area covers the point.
export function warningsAtPoint(warnings: Warning[], point: Point): Warning[] {
  return warnings
    .filter((warning) =>
      warning.polygons.some((polygon) =>
        isPointInPolygon(
          point,
          polygon.map(({ latitude, longitude }) =>
            projectToMapClamped(latitude, longitude),
          ),
        ),
      ),
    )
    .sort(compareWorstFirst)
}
