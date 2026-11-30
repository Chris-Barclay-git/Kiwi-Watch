import type { Ship } from '../types/ship'
import { projectToMap } from './projection'
import type { Point } from './projection'

// Ships are slow, so an hour-old position is still roughly right.
const MAX_AGE_MS = 60 * 60_000

export interface PlacedShip {
  ship: Ship
  position: Point
}

// Works out where each ship goes on the map.
// Ones off its edge, or not heard from in the last hour, are left out.
export function placeShips(ships: Ship[], now: Date): PlacedShip[] {
  return ships.flatMap((ship) => {
    const ageMs = now.getTime() - new Date(ship.seenAt).getTime()
    const position = projectToMap(ship.latitude, ship.longitude)
    return position && ageMs <= MAX_AGE_MS ? [{ ship, position }] : []
  })
}
