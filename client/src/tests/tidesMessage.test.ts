import { describe, expect, it } from 'vitest'
import type { TidesState } from '../hooks/useTides'
import { tidesMessage } from '../lib/tidesMessage'

function buildReadyState(failedCount: number): TidesState {
  return {
    status: 'ready',
    data: { ports: [], failedCount },
    refreshFailed: false,
    updatedAt: new Date('2026-11-30T00:00:00Z'),
  }
}

describe('tidesMessage', () => {
  it.each<{ name: string; state: TidesState; count: number; text: string }>([
    // Arrange
    { name: 'loading', state: { status: 'loading' }, count: 0, text: 'Loading' },
    {
      name: 'an error',
      state: { status: 'error' },
      count: 0,
      text: "couldn't load",
    },
    {
      name: 'tides that ran out',
      state: buildReadyState(0),
      count: 0,
      text: "couldn't load",
    },
    {
      name: 'a missing port',
      state: buildReadyState(1),
      count: 11,
      text: "1 port couldn't be loaded",
    },
    {
      name: 'all ports loaded',
      state: buildReadyState(0),
      count: 12,
      text: 'not for navigation',
    },
  ])('explains $name', ({ state, count, text }) => {
    // Act
    const result = tidesMessage(state, count)

    // Assert
    expect(result).toContain(text)
  })
})
