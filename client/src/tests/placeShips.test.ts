import { describe, expect, it } from 'vitest'
import { estimateShip, placeShips } from '../lib/placeShips'
import { projectToMap } from '../lib/projection'
import type { Ship } from '../types/ship'

const SEEN_AT = '2026-11-30T00:00:00Z'

function minutesLater(minutes: number): Date {
  return new Date(new Date(SEEN_AT).getTime() + minutes * 60_000)
}

// Makes a ship in Cook Strait, where some parts can be changed.
function buildShip(changes: Partial<Ship> = {}): Ship {
  return {
    id: '1',
    name: 'KAITAKI',
    kind: 'passenger',
    country: 'New Zealand',
    destination: null,
    latitude: -41.2,
    longitude: 174.5,
    heading: 90,
    course: null,
    speed: 17,
    seenAt: SEEN_AT,
    ...changes,
  }
}

describe('estimateShip', () => {
  // Off the West Coast, with nothing but sea to the west and south.
  const atSea = { latitude: -42, longitude: 168 }

  it('moves a ship along its course', () => {
    // Arrange: one degree is 60 nautical miles, so 20 knots for 30 minutes is a sixth of one
    const ship = buildShip({ ...atSea, course: 180, speed: 20 })

    // Act
    const { latitude, longitude } = estimateShip(ship, minutesLater(30))

    // Assert
    expect(latitude).toBeCloseTo(-42 - 10 / 60, 2)
    expect(longitude).toBeCloseTo(168, 5)
  })

  it('stops guessing after 30 minutes', () => {
    // Arrange
    const ship = buildShip({ ...atSea, course: 180, speed: 20 })

    // Act
    const atThirty = estimateShip(ship, minutesLater(30))
    const atFifty = estimateShip(ship, minutesLater(50))

    // Assert
    expect(atFifty).toEqual(atThirty)
  })

  it('leaves a stopped ship where it was seen', () => {
    // Arrange
    const ship = buildShip({ ...atSea, course: 180, speed: 0.2 })

    // Act
    const result = estimateShip(ship, minutesLater(30))

    // Assert
    expect(result).toEqual(atSea)
  })

  it('never sails a ship over land', () => {
    // Arrange: just off Hokitika, heading straight for it
    const offHokitika = { latitude: -42.7, longitude: 170.75 }
    const ship = buildShip({ ...offHokitika, course: 90, speed: 25 })

    // Act
    const result = estimateShip(ship, minutesLater(30))

    // Assert
    expect(result).toEqual(offHokitika)
  })
})

describe('placeShips', () => {
  it('puts a ship exactly where it was seen when its direction is unknown', () => {
    // Arrange
    const ship = buildShip()

    // Act
    const [placed] = placeShips([ship], minutesLater(30))

    // Assert
    expect(placed.position).toEqual(projectToMap(-41.2, 174.5))
  })

  it('leaves out ships off the map', () => {
    // Arrange
    const ship = buildShip({ longitude: 151 })

    // Act
    const result = placeShips([ship], minutesLater(0))

    // Assert
    expect(result).toEqual([])
  })

  it('leaves out ships not heard from for over an hour', () => {
    // Arrange
    const ship = buildShip()

    // Act
    const result = placeShips([ship], minutesLater(61))

    // Assert
    expect(result).toEqual([])
  })
})
