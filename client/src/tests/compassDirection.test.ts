import { describe, expect, it } from 'vitest'
import { compassDirection } from '../lib/compassDirection'

describe('compassDirection', () => {
  it.each([
    // Arrange
    { degrees: 0, expected: 'north' },
    { degrees: 44, expected: 'north-east' },
    { degrees: 90, expected: 'east' },
    { degrees: 225, expected: 'south-west' },
    { degrees: 350, expected: 'north' },
    { degrees: -90, expected: 'west' },
  ])('turns $degrees degrees into $expected', ({ degrees, expected }) => {
    // Act
    const result = compassDirection(degrees)

    // Assert
    expect(result).toBe(expected)
  })
})
