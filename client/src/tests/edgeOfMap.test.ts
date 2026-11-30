import { describe, expect, it } from 'vitest'
import { edgeOfMap } from '../lib/edgeOfMap'
import { MAP_HEIGHT, MAP_WIDTH } from '../lib/projection'

describe('edgeOfMap', () => {
  it.each([
    // Arrange
    { name: 'north', degrees: 0, x: MAP_WIDTH / 2, y: 16 },
    { name: 'east', degrees: 90, x: MAP_WIDTH - 16, y: MAP_HEIGHT / 2 },
    { name: 'south', degrees: 180, x: MAP_WIDTH / 2, y: MAP_HEIGHT - 16 },
    { name: 'west', degrees: 270, x: 16, y: MAP_HEIGHT / 2 },
  ])('finds the $name edge', ({ degrees, x, y }) => {
    // Act
    const point = edgeOfMap(degrees)

    // Assert
    expect(point.x).toBeCloseTo(x)
    expect(point.y).toBeCloseTo(y)
  })

  it('stays on the map in every direction', () => {
    // Arrange
    const everyDirection = Array.from({ length: 360 }, (_, degrees) => degrees)

    // Act
    const points = everyDirection.map(edgeOfMap)

    // Assert
    for (const { x, y } of points) {
      expect(x).toBeGreaterThanOrEqual(15.9)
      expect(x).toBeLessThanOrEqual(MAP_WIDTH - 15.9)
      expect(y).toBeGreaterThanOrEqual(15.9)
      expect(y).toBeLessThanOrEqual(MAP_HEIGHT - 15.9)
    }
  })
})
