import type { Plane } from '../types/plane'
import type { Place } from './globe'
import { moveAlong } from './moveAlong'
import { projectToMap } from './projection'
import type { Point } from './projection'

// After this long we no longer guess where a plane has got to.
const MAX_AGE_MS = 15 * 60_000

export interface PlacedPlane {
  plane: Plane
  position: Point
}

// Estimates where a plane is now, as if it kept flying the same way at the same speed.
export function estimatePosition(plane: Plane, now: Date): Place {
  const { latitude, longitude, heading, speed, seenAt } = plane
  if (heading === null || speed === null) return { latitude, longitude }

  // Clocks can disagree a little, so never go backwards.
  const ageMs = Math.max(0, now.getTime() - new Date(seenAt).getTime())
  const distance = speed * (ageMs / 1000)
  return moveAlong({ latitude, longitude }, heading, distance)
}

// Works out where each plane goes on the map.
// Planes that have flown off it, or haven't been heard from lately, are left out.
export function placePlanes(planes: Plane[], now: Date): PlacedPlane[] {
  return planes.flatMap((plane) => {
    const ageMs = now.getTime() - new Date(plane.seenAt).getTime()
    if (ageMs > MAX_AGE_MS) return []

    const { latitude, longitude } = estimatePosition(plane, now)
    const position = projectToMap(latitude, longitude)
    return position ? [{ plane, position }] : []
  })
}
