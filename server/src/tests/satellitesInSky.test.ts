import { describe, expect, it } from 'vitest'
import { prepareSatellites, satellitesInSky } from '../lib/satellitesInSky'
import type { Satellite } from '../types/satellite'

// The space station's real orbit from CelesTrak on 29 November 2026, under any id.
function buildSatellite(id: string): Satellite {
  return {
    id,
    name: 'TEST',
    purpose: 'other',
    owner: null,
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
}

// The station was over the southern Indian Ocean then, as another service confirmed.
const FAR_AWAY = 1795993421 * 1000
const DAY = 24 * 60 * 60_000
const TWO_MINUTES = 2 * 60_000

describe('satellitesInSky', () => {
  it('leaves out a satellite that is far away', async () => {
    // Arrange
    const prepared = prepareSatellites([buildSatellite('1')])

    // Act
    const result = await satellitesInSky(prepared, FAR_AWAY)

    // Assert
    expect(result).toEqual([])
  })

  it('finds a satellite when it comes over', async () => {
    // Arrange: look every two minutes for a day
    const prepared = prepareSatellites([buildSatellite('1')])
    const times = Array.from(
      { length: DAY / TWO_MINUTES },
      (_, index) => FAR_AWAY + index * TWO_MINUTES,
    )

    // Act
    let timesSeen = 0
    for (const time of times) {
      const result = await satellitesInSky(prepared, time)
      timesSeen += result.length
    }

    // Assert: it passes over a few times, but is away for nearly all of the day
    expect(timesSeen).toBeGreaterThan(0)
    expect(timesSeen).toBeLessThan(times.length / 10)
  })

  it('always includes the space station', async () => {
    // Arrange
    const prepared = prepareSatellites([buildSatellite('25544')])

    // Act
    const result = await satellitesInSky(prepared, FAR_AWAY)

    // Assert
    expect(result).toHaveLength(1)
  })
})
