import { describe, expect, it } from 'vitest'
import type { SatellitesState } from '../hooks/useSatellites'
import { satellitesMessage, stationMessage } from '../lib/spaceMessages'

const LOADING: SatellitesState = { status: 'loading' }
const ERROR: SatellitesState = { status: 'error' }
const READY: SatellitesState = {
  status: 'ready',
  data: [],
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}

describe('satellitesMessage', () => {
  it.each([
    // Arrange
    { state: LOADING, count: 0, text: 'Loading' },
    { state: ERROR, count: 0, text: "couldn't load" },
    { state: READY, count: 0, text: 'None of the brightest' },
    { state: READY, count: 1, text: '1 bright satellite is' },
    { state: READY, count: 2, text: '2 bright satellites are' },
  ])('says "$text"', ({ state, count, text }) => {
    // Act
    const result = satellitesMessage(state, count)

    // Assert
    expect(result).toContain(text)
  })
})

describe('stationMessage', () => {
  const soon = new Date(2026, 10, 30, 17, 0) // a Monday

  it.each([
    // Arrange
    { state: LOADING, isOver: false, next: null, text: 'Loading' },
    { state: ERROR, isOver: false, next: null, text: "couldn't load" },
    { state: READY, isOver: true, next: soon, text: 'over the map now' },
    { state: READY, isOver: false, next: soon, text: 'next over the map: Mon' },
    { state: READY, isOver: false, next: null, text: "isn't over the map" },
  ])('says "$text"', ({ state, isOver, next, text }) => {
    // Act
    const result = stationMessage(state, isOver, next)

    // Assert
    expect(result).toContain(text)
  })
})
