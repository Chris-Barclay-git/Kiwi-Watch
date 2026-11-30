import { describe, expect, it } from 'vitest'
import { distanceKm, headingBetween } from '../lib/globe'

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
