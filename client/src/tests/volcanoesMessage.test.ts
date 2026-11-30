import { describe, expect, it } from 'vitest'
import type { VolcanoesState } from '../hooks/useVolcanoes'
import { hasVolcanoesProblem, volcanoesMessage } from '../lib/volcanoesMessage'
import type { Volcano } from '../types/volcano'

const READY: VolcanoesState = {
  status: 'ready',
  data: [],
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}

// Makes a volcano with the given alert level.
function buildVolcano(level: number): Volcano {
  return {
    id: 'v',
    name: 'Volcano',
    level,
    activity: '',
    hazards: '',
    latitude: -39,
    longitude: 175,
  }
}

describe('volcanoesMessage', () => {
  it.each<{ name: string; state: VolcanoesState; text: string }>([
    // Arrange
    { name: 'loading', state: { status: 'loading' }, text: 'Loading' },
    { name: 'an error', state: { status: 'error' }, text: "couldn't load" },
    {
      name: 'a failed refresh',
      state: { ...READY, refreshFailed: true },
      text: 'may be out of date',
    },
  ])('explains $name', ({ state, text }) => {
    // Act
    const result = volcanoesMessage(state)

    // Assert
    expect(result).toContain(text)
  })

  it.each([
    // Arrange
    { levels: [], text: 'No volcano alerts right now.' },
    { levels: [0, 0], text: 'No volcano alerts right now.' },
    { levels: [1, 0], text: '1 volcano has an alert in place.' },
    { levels: [2, 1, 0], text: '2 volcanoes have alerts in place.' },
  ])('counts the alerts for levels $levels', ({ levels, text }) => {
    // Arrange
    const data = levels.map(buildVolcano)

    // Act
    const result = volcanoesMessage({ ...READY, data })

    // Assert
    expect(result).toBe(text)
  })
})

describe('hasVolcanoesProblem', () => {
  it.each<{ name: string; state: VolcanoesState; expected: boolean }>([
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
    const result = hasVolcanoesProblem(state)

    // Assert
    expect(result).toBe(expected)
  })
})
