import { describe, expect, it } from 'vitest'
import type { WarningsState } from '../hooks/useWarnings'
import { hasWarningsProblem, warningsMessage } from '../lib/warningsMessage'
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

  it('says some may be missing when they failed to load', () => {
    // Arrange
    const state: WarningsState = { status: 'error' }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe(
      "We couldn't load the weather warnings, so some may be missing.",
    )
  })

  it('says there are none when they loaded and the list is empty', () => {
    // Arrange
    const state: WarningsState = {
      status: 'ready',
      warnings: [],
      failedCount: 0,
      refreshFailed: false,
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
      failedCount: 0,
      refreshFailed: false,
      updatedAt: new Date('2026-11-30T00:00:00Z'),
    }

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toBe(HINT)
  })
})

// A "ready" state with no warnings, where the given parts can be changed.
function buildReadyState(parts: {
  failedCount?: number
  refreshFailed?: boolean
}): WarningsState {
  return {
    status: 'ready',
    warnings: [],
    failedCount: 0,
    refreshFailed: false,
    updatedAt: new Date('2026-11-30T00:00:00Z'),
    ...parts,
  }
}

describe('warningsMessage, when something is missing', () => {
  it.each([
    { failedCount: 1, text: "1 warning couldn't be loaded" },
    { failedCount: 3, text: "3 warnings couldn't be loaded" },
  ])('says how many are missing ($failedCount)', ({ failedCount, text }) => {
    // Arrange
    const state = buildReadyState({ failedCount })

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toContain(text)
  })

  it('never says there are none when the last refresh failed', () => {
    // Arrange
    const state = buildReadyState({ refreshFailed: true })

    // Act
    const result = warningsMessage(state, HINT)

    // Assert
    expect(result).toContain('may be out of date')
  })
})

describe('hasWarningsProblem', () => {
  it.each<{ name: string; state: WarningsState; expected: boolean }>([
    // Arrange
    { name: 'loading', state: { status: 'loading' }, expected: false },
    { name: 'an error', state: { status: 'error' }, expected: true },
    { name: 'all loaded', state: buildReadyState({}), expected: false },
    {
      name: 'some missing',
      state: buildReadyState({ failedCount: 1 }),
      expected: true,
    },
    {
      name: 'a failed refresh',
      state: buildReadyState({ refreshFailed: true }),
      expected: true,
    },
  ])('is $expected for $name', ({ state, expected }) => {
    // Act
    const result = hasWarningsProblem(state)

    // Assert
    expect(result).toBe(expected)
  })
})
