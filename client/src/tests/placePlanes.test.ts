import { describe, expect, it } from 'vitest'
import { estimatePosition, placePlanes } from '../lib/placePlanes'
import { projectToMap } from '../lib/projection'
import type { Plane } from '../types/plane'

const SEEN_AT = '2026-11-30T00:00:00Z'

// A time this many minutes after the plane was seen.
function minutesLater(minutes: number): Date {
  return new Date(new Date(SEEN_AT).getTime() + minutes * 60_000)
}

// Makes a plane over the middle of the country, where some parts can be changed.
function buildPlane(changes: Partial<Plane> = {}): Plane {
  return {
    id: 'c8200a',
    callsign: 'ANZ1',
    country: 'New Zealand',
    latitude: -41,
    longitude: 174,
    heading: 0,
    speed: 200,
    altitude: 9000,
    seenAt: SEEN_AT,
    ...changes,
  }
}

describe('estimatePosition', () => {
  it('moves a north-bound plane north by its speed times the time', () => {
    // Arrange
    const plane = buildPlane({ heading: 0, speed: 185.53 })

    // Act: ten minutes at 185.53 m/s is about 111.32 km, which is one degree
    const { latitude, longitude } = estimatePosition(plane, minutesLater(10))

    // Assert
    expect(latitude).toBeCloseTo(-40, 2)
    expect(longitude).toBeCloseTo(174, 5)
  })

  it('moves an east-bound plane further in degrees, as longitudes are closer here', () => {
    // Arrange
    const plane = buildPlane({ heading: 90, speed: 185.53 })

    // Act
    const { latitude, longitude } = estimatePosition(plane, minutesLater(10))

    // Assert
    expect(latitude).toBeCloseTo(-41, 5)
    expect(longitude).toBeCloseTo(174 + 1 / Math.cos((41 * Math.PI) / 180), 2)
  })

  it.each([
    { name: 'heading', changes: { heading: null } },
    { name: 'speed', changes: { speed: null } },
  ])('stays put without a $name', ({ changes }) => {
    // Arrange
    const plane = buildPlane(changes)

    // Act
    const result = estimatePosition(plane, minutesLater(10))

    // Assert
    expect(result).toEqual({ latitude: -41, longitude: 174 })
  })

  it('never goes backwards when the clocks disagree', () => {
    // Arrange
    const plane = buildPlane()

    // Act
    const result = estimatePosition(plane, minutesLater(-1))

    // Assert
    expect(result).toEqual({ latitude: -41, longitude: 174 })
  })
})

describe('placePlanes', () => {
  it('lines up with the rest of the map', () => {
    // Arrange
    const plane = buildPlane()

    // Act
    const [placed] = placePlanes([plane], minutesLater(0))

    // Assert
    expect(placed.position).toEqual(projectToMap(-41, 174))
  })

  it('leaves out planes that have flown off the map', () => {
    // Arrange
    const plane = buildPlane({ latitude: -33.6, heading: 0 })

    // Act
    const result = placePlanes([plane], minutesLater(10))

    // Assert
    expect(result).toEqual([])
  })

  it('leaves out planes not heard from for over 15 minutes', () => {
    // Arrange
    const plane = buildPlane({ speed: 0 })

    // Act
    const result = placePlanes([plane], minutesLater(16))

    // Assert
    expect(result).toEqual([])
  })
})
