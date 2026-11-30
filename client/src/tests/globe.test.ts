import { describe, expect, it } from 'vitest'
import { distanceKm, elevation, headingBetween } from '../lib/globe'

const AUCKLAND = { latitude: -36.85, longitude: 174.76 }
const WELLINGTON = { latitude: -41.29, longitude: 174.78 }
const EQUATOR = { latitude: 0, longitude: 0 }

describe('distanceKm', () => {
  it('is about 494 km from Auckland to Wellington', () => {
    // Arrange
    const from = AUCKLAND
    const to = WELLINGTON

    // Act
    const result = distanceKm(from, to)

    // Assert
    expect(result).toBeGreaterThan(490)
    expect(result).toBeLessThan(498)
  })
})

describe('headingBetween', () => {
  it.each([
    // Arrange
    { name: 'north', to: { latitude: 10, longitude: 0 }, expected: 0 },
    { name: 'east', to: { latitude: 0, longitude: 10 }, expected: 90 },
    { name: 'south', to: { latitude: -10, longitude: 0 }, expected: 180 },
    { name: 'west', to: { latitude: 0, longitude: -10 }, expected: 270 },
    {
      name: 'east, across the date line',
      to: { latitude: 0, longitude: 190 },
      from: { latitude: 0, longitude: 175 },
      expected: 90,
    },
  ])('is $expected for $name', ({ from = EQUATOR, to, expected }) => {
    // Act
    const result = headingBetween(from, to)

    // Assert
    expect(result).toBeCloseTo(expected)
  })
})

describe('elevation', () => {
  it('is 90 degrees for something straight above', () => {
    // Arrange
    const place = WELLINGTON

    // Act
    const result = elevation(place, place, 400)

    // Assert
    expect(result).toBeCloseTo(90)
  })

  it('is below the horizon for something on the other side of the world', () => {
    // Arrange
    const madrid = { latitude: 40.4, longitude: -3.7 }

    // Act
    const result = elevation(WELLINGTON, madrid, 400)

    // Assert
    expect(result).toBeLessThan(0)
  })

  it('gets lower as something moves away', () => {
    // Arrange
    const near = { latitude: -42, longitude: 174 }
    const far = { latitude: -50, longitude: 174 }

    // Act
    const nearElevation = elevation(WELLINGTON, near, 400)
    const farElevation = elevation(WELLINGTON, far, 400)

    // Assert
    expect(nearElevation).toBeGreaterThan(farElevation)
  })
})
