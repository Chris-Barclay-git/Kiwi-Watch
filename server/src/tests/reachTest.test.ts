import { describe, expect, it } from 'vitest'
import { summarisePlanes } from '../lib/reachTest'

describe('summarisePlanes', () => {
  it('counts only planes over the map, and how old their positions are', () => {
    // Arrange
    const response = {
      ac: [
        { lat: -41, lon: 174, seen_pos: 1 },
        { lat: -37, lon: 175, seen_pos: 3 },
        { lat: -45, lon: 170, seen_pos: 9 },
        { lat: -33, lon: 151 }, // Sydney: off the map
        {}, // no position
      ],
    }

    // Act
    const result = summarisePlanes(response)

    // Assert
    expect(result).toEqual({
      onMap: 3,
      medianAgeSeconds: 3,
      oldestAgeSeconds: 9,
    })
  })

  it('copes with no planes at all', () => {
    // Arrange
    const response = {}

    // Act
    const result = summarisePlanes(response)

    // Assert
    expect(result).toEqual({
      onMap: 0,
      medianAgeSeconds: null,
      oldestAgeSeconds: null,
    })
  })

  it('reads adsb.fi, which calls the list "aircraft"', () => {
    // Arrange
    const response = { aircraft: [{ lat: -41, lon: 174, seen_pos: 2 }] }

    // Act
    const result = summarisePlanes(response)

    // Assert
    expect(result.onMap).toBe(1)
  })
})
