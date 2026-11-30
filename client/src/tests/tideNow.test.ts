import { describe, expect, it } from 'vitest'
import { tideNow } from '../lib/tideNow'
import type { Tide } from '../types/tide'

// Tides every six hours: low, high, low, high, low, high.
const TIDES: Tide[] = [0, 6, 12, 18, 24, 30].map((hour, index) => ({
  time: new Date(Date.UTC(2026, 10, 30, hour)).toISOString(),
  height: index % 2 === 0 ? 0.2 : 2,
  kind: index % 2 === 0 ? 'low' : 'high',
}))

describe('tideNow', () => {
  it.each([
    // Arrange
    { hour: 3, direction: 'rising' }, // after the first low tide
    { hour: 9, direction: 'falling' }, // after the first high tide
  ])('is $direction at hour $hour', ({ hour, direction }) => {
    // Act
    const result = tideNow(TIDES, new Date(Date.UTC(2026, 10, 30, hour)))

    // Assert
    expect(result?.direction).toBe(direction)
  })

  it('lists the next four tides, soonest first', () => {
    // Arrange
    const now = new Date(Date.UTC(2026, 10, 30, 3))

    // Act
    const result = tideNow(TIDES, now)

    // Assert
    expect(result?.nextTides).toEqual(TIDES.slice(1, 5))
  })

  it('is null when there are no tides left', () => {
    // Arrange
    const now = new Date(Date.UTC(2026, 11, 25))

    // Act
    const result = tideNow(TIDES, now)

    // Assert
    expect(result).toBeNull()
  })
})
