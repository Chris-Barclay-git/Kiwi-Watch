import { describe, expect, it } from 'vitest'
import { compareWorstFirst } from '../lib/compareWarnings'
import type { WarningLevel } from '../types/warning'

describe('compareWorstFirst', () => {
  it('sorts red first, then orange, then yellow', () => {
    // Arrange
    const warnings: { level: WarningLevel }[] = [
      { level: 'yellow' },
      { level: 'red' },
      { level: 'orange' },
    ]

    // Act
    const result = [...warnings].sort(compareWorstFirst)

    // Assert
    expect(result.map((warning) => warning.level)).toEqual([
      'red',
      'orange',
      'yellow',
    ])
  })

  it('keeps warnings of the same level in the order they came', () => {
    // Arrange
    const warnings: { id: string; level: WarningLevel }[] = [
      { id: 'first', level: 'orange' },
      { id: 'second', level: 'orange' },
    ]

    // Act
    const result = [...warnings].sort(compareWorstFirst)

    // Assert
    expect(result.map((warning) => warning.id)).toEqual(['first', 'second'])
  })
})
