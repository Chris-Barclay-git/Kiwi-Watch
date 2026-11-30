import type { Point } from './projection'

// Is the point inside the shape? Draw a line sideways from the point and count how many
// edges it crosses: an odd number means the point is inside.
export function isPointInPolygon(point: Point, polygon: Point[]): boolean {
  let inside = false

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i]
    const b = polygon[j]

    const edgeStraddlesPoint = a.y > point.y !== b.y > point.y
    if (!edgeStraddlesPoint) {
      continue
    }

    // Where that edge is, sideways, at the height of the point.
    const edgeX = ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x
    if (point.x < edgeX) {
      inside = !inside
    }
  }

  return inside
}
