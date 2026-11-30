import { describe, expect, it } from 'vitest'
import type { SatelliteGroup } from '../data/satelliteGroups'
import { getSatellites } from '../lib/getSatellites'
import type { SatelliteSource } from '../lib/getSatellites'

const STATIONS: SatelliteGroup = {
  name: 'stations',
  purpose: 'station',
  onlyIds: ['25544'],
}
const WEATHER: SatelliteGroup = { name: 'weather', purpose: 'weather' }
const EARTH: SatelliteGroup = { name: 'resource', purpose: 'earth' }

// Makes a source whose satellites are given as "name,id,owner" rows.
function buildSource(group: SatelliteGroup, rows: string[]): SatelliteSource {
  const csv = ['OBJECT_NAME,NORAD_CAT_ID,OWNER', ...rows].join('\n')
  return { group, getOrbits: async () => csv, getCatalogue: async () => csv }
}

describe('getSatellites', () => {
  it('says what each satellite is for and who owns it', async () => {
    // Arrange
    const sources = [buildSource(WEATHER, ['NOAA 20 (JPSS-1),43013,US'])]

    // Act
    const [satellite] = await getSatellites(sources)

    // Assert
    expect(satellite).toMatchObject({
      id: '43013',
      name: 'NOAA 20 (JPSS-1)',
      purpose: 'weather',
      owner: 'United States',
    })
    expect(satellite.orbit.NORAD_CAT_ID).toBe('43013')
  })

  it('leaves the owner blank when we do not know it', async () => {
    // Arrange
    const sources = [buildSource(WEATHER, ['MYSTERY,1,???'])]

    // Act
    const [satellite] = await getSatellites(sources)

    // Assert
    expect(satellite.owner).toBeNull()
  })

  it('keeps only the stations, not what is docked to them', async () => {
    // Arrange
    const sources = [
      buildSource(STATIONS, ['ISS (ZARYA),25544,ISS', 'DRAGON,99999,US']),
    ]

    // Act
    const satellites = await getSatellites(sources)

    // Assert
    expect(satellites.map(({ id }) => id)).toEqual(['25544'])
  })

  it('lists a satellite in two groups once, as the first', async () => {
    // Arrange
    const sources = [
      buildSource(WEATHER, ['SUOMI NPP,37849,US']),
      buildSource(EARTH, ['SUOMI NPP,37849,US']),
    ]

    // Act
    const satellites = await getSatellites(sources)

    // Assert
    expect(satellites).toHaveLength(1)
    expect(satellites[0].purpose).toBe('weather')
  })

  it('stops after the first failure, as CelesTrak asks', async () => {
    // Arrange
    let laterRequests = 0
    const broken: SatelliteSource = {
      group: WEATHER,
      getOrbits: async () => {
        throw new Error('CelesTrak responded with status 403')
      },
      getCatalogue: async () => '',
    }
    const later: SatelliteSource = {
      group: EARTH,
      getOrbits: async () => String(laterRequests++),
      getCatalogue: async () => '',
    }

    // Act
    const act = () => getSatellites([broken, later])

    // Assert
    await expect(act()).rejects.toThrow('status 403')
    expect(laterRequests).toBe(0)
  })
})
