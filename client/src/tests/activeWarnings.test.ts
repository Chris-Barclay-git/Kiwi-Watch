import { describe, expect, it } from 'vitest'
import { activeWarnings } from '../lib/activeWarnings'
import type { Warning } from '../types/warning'

const NOW = new Date('2026-11-30T12:00:00+13:00')

// Makes a warning that ends at the given time.
function buildWarning(expires: string): Warning {
  return {
    id: 'w1',
    headline: 'Test warning',
    level: 'yellow',
    description: '',
    instruction: '',
    areaDescription: 'Test area',
    onset: '2026-11-30T06:00:00+13:00',
    expires,
    polygons: [],
  }
}

describe('activeWarnings', () => {
  it('keeps a warning that has not ended', () => {
    // Arrange
    const warning = buildWarning('2026-11-30T12:01:00+13:00')

    // Act
    const result = activeWarnings([warning], NOW)

    // Assert
    expect(result).toEqual([warning])
  })

  it('drops a warning at the moment it ends', () => {
    // Arrange
    const warning = buildWarning('2026-11-30T12:00:00+13:00')

    // Act
    const result = activeWarnings([warning], NOW)

    // Assert
    expect(result).toEqual([])
  })

  it.each(['', 'until further notice'])(
    'keeps a warning whose end time is "%s"',
    (expires) => {
      // Arrange
      const warning = buildWarning(expires)

      // Act
      const result = activeWarnings([warning], NOW)

      // Assert
      expect(result).toEqual([warning])
    },
  )
})
