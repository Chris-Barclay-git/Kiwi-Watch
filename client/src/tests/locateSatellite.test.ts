import { describe, expect, it } from 'vitest'
import { distanceKm } from '../lib/globe'
import { locateSatellite } from '../lib/locateSatellite'
import { placeNearby } from '../lib/placeNearby'
import { nextTimeOverMap, placeSatellites } from '../lib/placeSatellites'
import { isInsideMap } from '../lib/projection'
import type { Satellite } from '../types/satellite'

// The space station's real orbit from CelesTrak on 29 November 2026.
const ISS: Satellite = {
  id: '25544',
  name: 'ISS (ZARYA)',
  purpose: 'station',
  owner: 'International',
  orbit: {
    OBJECT_NAME: 'ISS (ZARYA)',
    OBJECT_ID: '1998-067A',
    EPOCH: '2026-11-29T18:45:21.669984',
    MEAN_MOTION: '15.49654492',
    ECCENTRICITY: '.000745',
    INCLINATION: '51.6309',
    RA_OF_ASC_NODE: '200.5902',
    ARG_OF_PERICENTER: '78.4867',
    MEAN_ANOMALY: '281.6958',
    EPHEMERIS_TYPE: '0',
    CLASSIFICATION_TYPE: 'U',
    NORAD_CAT_ID: '25544',
    ELEMENT_SET_NO: '999',
    REV_AT_EPOCH: '59742',
    BSTAR: '.87588E-4',
    MEAN_MOTION_DOT: '.4488E-4',
    MEAN_MOTION_DDOT: '0',
  },
}

// Where a different service (wheretheiss.at) said the station was at this moment.
const MEASURED_AT = new Date(1795993421 * 1000)
const MEASURED = {
  latitude: -50.340718,
  longitude: 73.188122,
  altitudeKm: 439.6,
}

describe('locateSatellite', () => {
  it('agrees with another service about where the space station is', () => {
    // Arrange
    const time = MEASURED_AT

    // Act
    const location = locateSatellite(ISS, time)!

    // Assert
    expect(distanceKm(location, MEASURED)).toBeLessThan(20)
    expect(Math.abs(location.altitudeKm - MEASURED.altitudeKm)).toBeLessThan(5)
  })
})

describe('nextTimeOverMap', () => {
  it('finds a time when the station really is over the map', () => {
    // Arrange
    const from = MEASURED_AT

    // Act
    const time = nextTimeOverMap(ISS, from, 24)!

    // Assert
    const location = locateSatellite(ISS, time)!
    expect(isInsideMap(location.latitude, location.longitude)).toBe(true)
    expect(placeSatellites([ISS], time)).toHaveLength(1)
  })

  it('gives null when it does not come over in time', () => {
    // Arrange
    const from = MEASURED_AT // it is far away, over the southern Indian Ocean

    // Act
    const time = nextTimeOverMap(ISS, from, 0.05)

    // Assert
    expect(time).toBeNull()
  })
})

describe('placeSatellites', () => {
  it('leaves out satellites that are not over the map', () => {
    // Arrange
    const now = MEASURED_AT

    // Act
    const result = placeSatellites([ISS], now)

    // Assert
    expect(result).toEqual([])
  })
})

describe('placeNearby', () => {
  it('leaves out satellites below the horizon', () => {
    // Arrange
    const now = MEASURED_AT

    // Act
    const result = placeNearby([ISS], now)

    // Assert
    expect(result).toEqual([])
  })

  it('shows a satellite just off the map, and then not once it is over it', () => {
    // Arrange: a minute before it arrives, it must be close by
    const arrival = nextTimeOverMap(ISS, MEASURED_AT, 24)!
    const justBefore = new Date(arrival.getTime() - 60_000)

    // Act
    const before = placeNearby([ISS], justBefore)
    const after = placeNearby([ISS], arrival)

    // Assert
    expect(before).toHaveLength(1)
    expect(after).toEqual([])
  })

  it('shows only one satellite in each part of the edge', () => {
    // Arrange
    const arrival = nextTimeOverMap(ISS, MEASURED_AT, 24)!
    const justBefore = new Date(arrival.getTime() - 60_000)
    const twin = { ...ISS, id: 'twin' }

    // Act
    const result = placeNearby([ISS, twin], justBefore)

    // Assert
    expect(result).toHaveLength(1)
  })
})
