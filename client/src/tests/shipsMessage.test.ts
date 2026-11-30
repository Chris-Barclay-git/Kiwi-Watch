import { describe, expect, it } from 'vitest'
import type { ShipsState } from '../hooks/useShips'
import { shipsMessage } from '../lib/shipsMessage'

const READY: ShipsState = {
  status: 'ready',
  data: [],
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}

describe('shipsMessage', () => {
  it.each<{ state: ShipsState; count: number; text: string }>([
    // Arrange
    { state: { status: 'loading' }, count: 0, text: 'Loading ships' },
    { state: { status: 'error' }, count: 0, text: "couldn't load the ships" },
    {
      state: { ...READY, refreshFailed: true },
      count: 0,
      text: "couldn't refresh the ships",
    },
    { state: READY, count: 0, text: 'No ships to show' },
    { state: READY, count: 1, text: '1 ship.' },
    { state: READY, count: 52, text: '52 ships.' },
  ])('says "$text"', ({ state, count, text }) => {
    // Act
    const result = shipsMessage(state, count)

    // Assert
    expect(result).toContain(text)
  })
})
