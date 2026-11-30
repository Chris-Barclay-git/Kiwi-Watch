import { describe, expect, it } from 'vitest'
import { buildSatellites } from '../lib/buildSatellites'
import type { SatellitePurpose } from '../types/satellite'

// Builds the one satellite described by a name, catalogue number and owner code.
function buildOne(
  name: string,
  id: string,
  owner: string,
  purposes = new Map<string, SatellitePurpose>(),
) {
  const orbits = `OBJECT_NAME,NORAD_CAT_ID\n${name},${id}`
  const catalogue = `OBJECT_NAME,NORAD_CAT_ID,OWNER\n${name},${id},${owner}`
  return buildSatellites(orbits, catalogue, purposes)[0]
}

describe('buildSatellites', () => {
  it('joins the orbit with who owns it', () => {
    // Arrange
    const name = 'NOAA 20 (JPSS-1)'

    // Act
    const satellite = buildOne(name, '43013', 'US')

    // Assert
    expect(satellite).toMatchObject({
      id: '43013',
      name,
      owner: 'United States',
    })
    expect(satellite.orbit.NORAD_CAT_ID).toBe('43013')
  })

  it('leaves the owner blank when we do not know it', () => {
    // Arrange
    const ownerCode = '???'

    // Act
    const satellite = buildOne('MYSTERY', '1', ownerCode)

    // Assert
    expect(satellite.owner).toBeNull()
  })

  it.each([
    // Arrange
    { name: 'ISS (ZARYA)', id: '25544', expected: 'station' },
    { name: 'STARLINK-1234', id: '2', expected: 'internet' },
    { name: 'ONEWEB-0012', id: '3', expected: 'internet' },
    { name: 'NOAA 20', id: '43013', expected: 'weather' },
    { name: 'MYSTERY', id: '4', expected: 'other' },
  ])('says $name is for $expected', ({ name, id, expected }) => {
    // Arrange
    const purposes = new Map<string, SatellitePurpose>([['43013', 'weather']])

    // Act
    const satellite = buildOne(name, id, 'US', purposes)

    // Assert
    expect(satellite.purpose).toBe(expected)
  })
})
