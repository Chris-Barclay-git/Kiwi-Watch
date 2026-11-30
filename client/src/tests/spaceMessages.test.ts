import { describe, expect, it } from 'vitest'
import type { SatellitesState } from '../hooks/useSatellites'
import {
  internetMessage,
  satellitesMessage,
  stationMessage,
} from '../lib/spaceMessages'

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
    { state: LOADING, over: 0, nearby: 0, text: 'Loading' },
    { state: ERROR, over: 0, nearby: 0, text: "couldn't load" },
    { state: READY, over: 0, nearby: 0, text: '0 satellites over the map' },
    { state: READY, over: 1, nearby: 9, text: '1 satellite over the map' },
    { state: READY, over: 15, nearby: 9, text: '9 nearby' },
  ])('says "$text"', ({ state, over, nearby, text }) => {
    // Act
    const result = satellitesMessage(state, over, nearby)

    // Assert
    expect(result).toContain(text)
  })
})

describe('internetMessage', () => {
  it.each([
    // Arrange
    { state: LOADING, over: 0, text: 'Loading' },
    { state: ERROR, over: 0, text: "couldn't load" },
    { state: READY, over: 1, text: '1 internet satellite over' },
    { state: READY, over: 70, text: '70 internet satellites over' },
  ])('says "$text"', ({ state, over, text }) => {
    // Act
    const result = internetMessage(state, over)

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
