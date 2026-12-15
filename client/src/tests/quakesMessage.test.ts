import { describe, expect, it } from 'vitest'
import type { QuakesState } from '../hooks/useQuakes'
import { quakesMessage } from '../lib/quakesMessage'

const READY: QuakesState = {
  status: 'ready',
  quakes: [],
  updatedAt: new Date('2026-12-16T00:00:00Z'),
}

describe('quakesMessage', () => {
  it.each<{ state: QuakesState; count: number; offMap: number; text: string }>([
    // Arrange
    { state: { status: 'loading' }, count: 0, offMap: 0, text: 'Loading' },
    { state: { status: 'error' }, count: 0, offMap: 0, text: "couldn't load" },
    { state: READY, count: 0, offMap: 0, text: 'No quakes of magnitude 4.5' },
    { state: READY, count: 1, offMap: 0, text: '1 quake of magnitude 4.5' },
    { state: READY, count: 3, offMap: 0, text: '3 quakes of magnitude 4.5' },
    { state: READY, count: 3, offMap: 1, text: '1 is off the map' },
    { state: READY, count: 3, offMap: 2, text: '2 are off the map' },
  ])('says "$text"', ({ state, count, offMap, text }) => {
    // Act
    const result = quakesMessage(state, count, offMap)

    // Assert
    expect(result).toContain(text)
  })
})
