import { describe, expect, it } from 'vitest'
import { placeShips } from '../lib/placeShips'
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
    speed: 17,
    seenAt: SEEN_AT,
    ...changes,
  }
}

describe('placeShips', () => {
  it('puts a ship exactly where it was seen', () => {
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
