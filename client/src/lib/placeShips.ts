import type { Ship } from '../types/ship'
import type { Place } from './globe'
import { islandAtPoint } from './islandAtPoint'
import { moveAlong } from './moveAlong'
import { projectToMap } from './projection'
import type { Point } from './projection'

const MINUTE = 60_000

// Ships not heard from for this long are left out.
const MAX_AGE_MS = 60 * MINUTE

// After this long we stop guessing: it may well have turned.
const MAX_GUESS_MS = 30 * MINUTE

// Slower than this (in knots) counts as stopped.
const MOVING_SPEED = 0.5
const METRES_PER_SECOND_PER_KNOT = 0.5144

export interface PlacedShip {
  ship: Ship
  position: Point
}

// Estimates where a ship is now, as if it kept going the same way at the same speed.
export function estimateShip(ship: Ship, now: Date): Place {
  const seen: Place = { latitude: ship.latitude, longitude: ship.longitude }
  if (ship.course === null || ship.speed < MOVING_SPEED) return seen

  // Clocks can disagree a little, so never go backwards.
  const ageMs = Math.max(0, now.getTime() - new Date(ship.seenAt).getTime())
  const seconds = Math.min(ageMs, MAX_GUESS_MS) / 1000
  const metres = ship.speed * METRES_PER_SECOND_PER_KNOT * seconds
  const guess = moveAlong(seen, ship.course, metres)

  // Ships don't sail over land, so if our guess does, use where it was seen.
  const guessPoint = projectToMap(guess.latitude, guess.longitude)
  return guessPoint && islandAtPoint(guessPoint) ? seen : guess
}

// Works out where each ship goes on the map.
// Ones off its edge, or not heard from in the last hour, are left out.
export function placeShips(ships: Ship[], now: Date): PlacedShip[] {
  return ships.flatMap((ship) => {
    const ageMs = now.getTime() - new Date(ship.seenAt).getTime()
    if (ageMs > MAX_AGE_MS) return []

    const { latitude, longitude } = estimateShip(ship, now)
    const position = projectToMap(latitude, longitude)
    return position ? [{ ship, position }] : []
  })
}
