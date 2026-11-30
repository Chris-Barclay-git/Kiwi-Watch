import { describe, expect, it } from 'vitest'
import { fetchSatellites } from '../lib/fetchSatellites'

const ORBITS_CSV = `OBJECT_NAME,EPOCH,MEAN_MOTION,NORAD_CAT_ID
ISS (ZARYA),2026-11-29T18:45:21.669984,15.49654492,25544
THOR AGENA D R/B,2026-11-29T00:33:18.326592,14.34119204,733
MYSTERY,2026-11-29T00:33:18.326592,14.1,999
`
const CATALOGUE_CSV = `OBJECT_NAME,NORAD_CAT_ID,OBJECT_TYPE,OWNER
ISS (ZARYA),25544,PAY,ISS
THOR AGENA D R/B,733,R/B,US
`

// A fake fetch that answers the orbits address, then the catalogue address.
function makeFakeFetch(orbits: string, catalogue: string): typeof fetch {
  return (async (url: string) =>
    new Response(url.includes('/satcat/') ? catalogue : orbits)) as typeof fetch
}

describe('fetchSatellites', () => {
  it('joins each orbit with what the object is and who owns it', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(ORBITS_CSV, CATALOGUE_CSV)

    // Act
    const [station, rocket] = await fetchSatellites(fakeFetch)

    // Assert
    expect(station).toMatchObject({
      id: '25544',
      name: 'ISS (ZARYA)',
      kind: 'station',
      owner: 'International',
    })
    expect(station.orbit.MEAN_MOTION).toBe('15.49654492')
    expect(rocket).toMatchObject({ kind: 'rocket', owner: 'United States' })
  })

  it('keeps an object that is missing from the catalogue', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(ORBITS_CSV, CATALOGUE_CSV)

    // Act
    const satellites = await fetchSatellites(fakeFetch)

    // Assert
    expect(satellites[2]).toMatchObject({ kind: 'satellite', owner: null })
  })

  it('throws an error when it gets a message instead of a list', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch('No GP data found', CATALOGUE_CSV)

    // Act
    const act = () => fetchSatellites(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('not a list')
  })

  it('stops after the first failure, as CelesTrak asks', async () => {
    // Arrange
    let requests = 0
    const fakeFetch = (async () => {
      requests++
      return new Response('Forbidden', { status: 403 })
    }) as typeof fetch

    // Act
    const act = () => fetchSatellites(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('CelesTrak responded with status 403')
    expect(requests).toBe(1)
  })
})
