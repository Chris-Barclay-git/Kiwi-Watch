import { describe, expect, it } from 'vitest'
import type { PolledData } from '../hooks/usePolledData'
import { hasDataProblem } from '../lib/hasDataProblem'

const READY: PolledData<string> = {
  status: 'ready',
  data: 'something',
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}

describe('hasDataProblem', () => {
  it.each<{ name: string; state: PolledData<string>; expected: boolean }>([
    // Arrange
    { name: 'loading', state: { status: 'loading' }, expected: false },
    { name: 'an error', state: { status: 'error' }, expected: true },
    { name: 'all loaded', state: READY, expected: false },
    {
      name: 'a failed refresh',
      state: { ...READY, refreshFailed: true },
      expected: true,
    },
  ])('is $expected for $name', ({ state, expected }) => {
    // Act
    const result = hasDataProblem(state)

    // Assert
    expect(result).toBe(expected)
  })
})
