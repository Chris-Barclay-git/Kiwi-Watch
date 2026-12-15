import { describe, expect, it } from 'vitest'
import { countryFromAddress } from '../lib/adsbFiToPlanes'
import { CIRCLE_MILES, CIRCLES, fetchPlanes } from '../lib/fetchPlanes'

const NOW_SECONDS = 1797376728 // 2026-12-15T23:18:48Z

// Makes a plane in adsb.fi's shape, where some parts can be changed.
function buildAircraft(changes: Record<string, unknown> = {}) {
  return {
    hex: 'c8200a',
    flight: 'ANZ625M ',
    lat: -43.8067,
    lon: 172.0365,
    alt_baro: 11000,
    gs: 264.4,
    track: 55.2,
    seen_pos: 2,
    ...changes,
  }
}

// A fake adsb.fi that gives the same planes for every circle,
// and notes each address it was asked for.
function makeFakeFetch(aircraft: unknown[], requestedUrls: string[] = []) {
  return (async (url: string) => {
    requestedUrls.push(url)
    return new Response(JSON.stringify({ now: NOW_SECONDS, aircraft }))
  }) as typeof fetch
}

const noPause = async () => {}

describe('fetchPlanes', () => {
  it('returns planes in our shape', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch([buildAircraft()])

    // Act
    const planes = await fetchPlanes(fakeFetch, noPause)

    // Assert
    expect(planes).toHaveLength(1)
    const [plane] = planes
    expect(plane).toMatchObject({
      id: 'c8200a',
      callsign: 'ANZ625M',
      country: 'New Zealand',
      latitude: -43.8067,
      longitude: 172.0365,
      heading: 55.2,
      seenAt: '2026-12-15T23:18:46.000Z', // 2 seconds before the answer
    })
    expect(plane.speed).toBeCloseTo(136, 0) // metres a second
    expect(plane.altitude).toBeCloseTo(3352.8) // metres
  })

  it('lists a plane seen in two circles once', async () => {
    // Arrange: every circle sends the same plane
    const fakeFetch = makeFakeFetch([buildAircraft()])

    // Act
    const planes = await fetchPlanes(fakeFetch, noPause)

    // Assert
    expect(planes).toHaveLength(1)
  })

  it('asks for every circle, pausing between them', async () => {
    // Arrange
    const requestedUrls: string[] = []
    const pauses: number[] = []

    // Act
    await fetchPlanes(makeFakeFetch([], requestedUrls), async (ms) => {
      pauses.push(ms)
    })

    // Assert
    expect(requestedUrls).toHaveLength(CIRCLES.length)
    expect(requestedUrls[0]).toBe(
      'https://opendata.adsb.fi/api/v2/lat/-36/lon/168.5/dist/250',
    )
    expect(pauses).toHaveLength(CIRCLES.length - 1)
    expect(Math.min(...pauses)).toBeGreaterThanOrEqual(1000)
  })

  it.each([
    { name: 'on the ground', changes: { alt_baro: 'ground' } },
    { name: 'without a latitude', changes: { lat: undefined } },
    { name: 'without a longitude', changes: { lon: undefined } },
  ])('leaves out planes $name', async ({ changes }) => {
    // Arrange
    const fakeFetch = makeFakeFetch([buildAircraft(changes)])

    // Act
    const planes = await fetchPlanes(fakeFetch, noPause)

    // Assert
    expect(planes).toEqual([])
  })

  it('keeps a plane with no speed, heading, height or callsign', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch([
      buildAircraft({
        flight: undefined,
        gs: undefined,
        track: undefined,
        alt_baro: undefined,
      }),
    ])

    // Act
    const [plane] = await fetchPlanes(fakeFetch, noPause)

    // Assert
    expect(plane).toMatchObject({
      callsign: null,
      speed: null,
      heading: null,
      altitude: null,
    })
  })

  it('throws an error when adsb.fi says we asked too often', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Too many requests', { status: 429 })) as typeof fetch

    // Act
    const act = () => fetchPlanes(fakeFetch, noPause)

    // Assert
    await expect(act()).rejects.toThrow('adsb.fi responded with status 429')
  })
})

describe('CIRCLES', () => {
  // Rough distance in nautical miles; fine over these short distances.
  function milesBetween(a: [number, number], b: [number, number]): number {
    const middleLatitude = ((a[0] + b[0]) / 2) * (Math.PI / 180)
    const north = (a[0] - b[0]) * 60
    const east = (a[1] - b[1]) * 60 * Math.cos(middleLatitude)
    return Math.hypot(north, east)
  }

  it('cover every part of the map', () => {
    // Arrange: points every half degree across the map
    const points: [number, number][] = []
    for (let latitude = -48.5; latitude <= -33.5; latitude += 0.5) {
      for (let longitude = 165.5; longitude <= 179.5; longitude += 0.5) {
        points.push([latitude, longitude])
      }
    }

    // Act
    const uncovered = points.filter((point) =>
      CIRCLES.every((circle) => milesBetween(point, circle) > CIRCLE_MILES),
    )

    // Assert
    expect(uncovered).toEqual([])
  })
})

describe('countryFromAddress', () => {
  it.each([
    // Arrange
    { hex: 'c81d0e', country: 'New Zealand' },
    { hex: '7c6b2d', country: 'Australia' },
    { hex: 'a1b2c3', country: 'United States' },
    { hex: '76cd51', country: 'Singapore' },
    { hex: '000001', country: null },
  ])('says $hex is from $country', ({ hex, country }) => {
    // Act
    const result = countryFromAddress(hex)

    // Assert
    expect(result).toBe(country)
  })
})
