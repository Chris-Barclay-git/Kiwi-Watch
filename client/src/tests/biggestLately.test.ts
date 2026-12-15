import { describe, expect, it } from 'vitest'
import { biggestLately } from '../lib/biggestLately'
import type { Quake } from '../types/quake'

const NOW = new Date('2026-12-16T00:00:00Z')

// Makes a quake with only the parts that matter to these tests filled in.
function buildQuake(id: string, magnitude: number, time: string): Quake {
  return {
    id,
    magnitude,
    time,
    depthKm: 10,
    locality: 'Test place',
    latitude: -41,
    longitude: 174,
    mmi: 3,
  }
}

describe('biggestLately', () => {
  it('picks the newest big quakes from the last week, newest first', () => {
    // Arrange: given oldest first, to check it sorts them
    const quakes = [
      buildQuake('old-big', 6.0, '2026-12-01T00:00:00Z'),
      buildQuake('big', 5.0, '2026-12-14T00:00:00Z'),
      buildQuake('small', 3.0, '2026-12-15T00:00:00Z'),
      buildQuake('newest-big', 4.5, '2026-12-15T12:00:00Z'),
    ]

    // Act
    const result = biggestLately(quakes, NOW)

    // Assert
    expect(result.map((quake) => quake.id)).toEqual(['newest-big', 'big'])
  })

  it('leaves the list it was given in its original order', () => {
    // Arrange
    const quakes = [
      buildQuake('a', 5.0, '2026-12-14T00:00:00Z'),
      buildQuake('b', 5.0, '2026-12-15T00:00:00Z'),
    ]

    // Act
    biggestLately(quakes, NOW)

    // Assert
    expect(quakes.map((quake) => quake.id)).toEqual(['a', 'b'])
  })
})
