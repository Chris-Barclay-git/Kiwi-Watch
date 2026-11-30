import { describe, expect, it } from 'vitest'
import type { WarningsState } from '../hooks/useWarnings'
import { warningsMessage } from '../lib/warningsMessage'
import type { Warning } from '../types/warning'

const HINT = 'Tap a coloured area for details.'

describe('warningsMessage', () => {
  it('says the warnings are loading', () => {
    // Arrange
    const state: WarningsState = { status: 'loading' }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe('Loading weather warnings…')
  })

  it('says the map may be missing warnings when they failed to load', () => {
    // Arrange
    const state: WarningsState = { status: 'error' }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe(
      "We couldn't load the weather warnings, so the map may be missing some.",
    )
  })

  it('says there are none when they loaded and the list is empty', () => {
    // Arrange
    const state: WarningsState = {
      status: 'ready',
      warnings: [],
      updatedAt: new Date('2026-11-30T00:00:00Z'),
    }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe('No weather warnings right now.')
  })

  it('gives the hint when there are warnings', () => {
    // Arrange
    const warning: Warning = {
      id: 'w1',
      headline: 'Heavy Rain Watch',
      level: 'yellow',
      description: 'Rain is expected.',
      instruction: '',
      areaDescription: 'Fiordland',
      onset: '2026-11-30T00:00:00Z',
      expires: '2026-12-01T00:00:00Z',
      polygons: [],
    }
    const state: WarningsState = {
      status: 'ready',
      warnings: [warning],
      updatedAt: new Date('2026-11-30T00:00:00Z'),
    }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe(HINT)
  })
})
