import { describe, expect, it } from 'vitest'
import type { PlanesState } from '../hooks/usePlanes'
import { planesMessage } from '../lib/planesMessage'

const READY: PlanesState = {
  status: 'ready',
  data: [],
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}

describe('planesMessage', () => {
  it.each<{ state: PlanesState; count: number; text: string }>([
    // Arrange
    { state: { status: 'loading' }, count: 0, text: 'Loading planes' },
    { state: { status: 'error' }, count: 0, text: "couldn't load the planes" },
    {
      state: { ...READY, refreshFailed: true },
      count: 0,
      text: "couldn't refresh the planes",
    },
    { state: READY, count: 0, text: 'No planes to show' },
    { state: READY, count: 1, text: '1 plane.' },
    { state: READY, count: 52, text: '52 planes.' },
  ])('says "$text"', ({ state, count, text }) => {
    // Act
    const result = planesMessage(state, count)

    // Assert
    expect(result).toContain(text)
  })
})
