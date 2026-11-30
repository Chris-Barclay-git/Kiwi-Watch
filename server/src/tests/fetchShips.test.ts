import { describe, expect, it } from 'vitest'
import { fetchShips } from '../lib/fetchShips'

const NOW = Date.parse('2026-11-30T00:00:00Z')

// Makes a cargo ship, where some parts can be changed.
function buildVessel(changes: Record<string, unknown> = {}) {
  return {
    geometry: { type: 'Point', coordinates: [173.99, -34.73] },
    properties: {
      mmsi: 229054000,
      name: 'CMA CGM DUTCH HARBOR',
      type: 71,
      sog: 13.1,
      cog: 308.1,
      heading: 309,
      destination: 'AUSYD',
      seen: '2026-11-29T23:55:00Z',
      ...changes,
    },
  }
}

// Every strip answers with the same vessels.
function fetchShipsFrom(features: unknown[], requestedUrls: string[] = []) {
  const fakeFetch = (async (url: string) => {
    requestedUrls.push(url)
    return new Response(JSON.stringify({ features }))
  }) as typeof fetch
  return fetchShips(fakeFetch, () => NOW)
}

describe('fetchShips', () => {
  it('returns ships in our shape, each one once', async () => {
    // Arrange
    const vessels = [buildVessel()]

    // Act
    const ships = await fetchShipsFrom(vessels)

    // Assert
    expect(ships).toEqual([
      {
        id: '229054000',
        name: 'CMA CGM DUTCH HARBOR',
        kind: 'cargo',
        country: 'Malta',
        destination: 'AUSYD',
        latitude: -34.73,
        longitude: 173.99,
        heading: 309,
        course: 308.1,
        speed: 13.1,
        seenAt: '2026-11-29T23:55:00Z',
      },
    ])
  })

  it('asks for the whole map in strips small enough for Open Waters', async () => {
    // Arrange
    const requestedUrls: string[] = []

    // Act
    await fetchShipsFrom([], requestedUrls)

    // Assert
    const boxes = requestedUrls.map((url) =>
      new URL(url).searchParams.get('bbox')!.split(',').map(Number),
    )
    for (const [south, west, north, east] of boxes) {
      expect((north - south) * (east - west)).toBeLessThanOrEqual(100)
    }
    expect(Math.min(...boxes.map(([south]) => south))).toBe(-48.5)
    expect(Math.max(...boxes.map(([, , north]) => north))).toBe(-33.5)
  })

  it.each([
    { name: 'without a name', changes: { name: ' ' } },
    { name: 'of unknown type', changes: { type: undefined } },
    { name: 'that are sailing boats', changes: { type: 36 } },
    { name: 'that are pleasure boats', changes: { type: 37 } },
    {
      name: 'not heard from for an hour',
      changes: { seen: '2026-11-29T22:59:00Z' },
    },
  ])('leaves out ships $name', async ({ changes }) => {
    // Arrange
    const vessels = [buildVessel(changes)]

    // Act
    const ships = await fetchShipsFrom(vessels)

    // Assert
    expect(ships).toEqual([])
  })

  it.each([
    { type: 30, kind: 'fishing' },
    { type: 49, kind: 'passenger' },
    { type: 60, kind: 'passenger' },
    { type: 79, kind: 'cargo' },
    { type: 80, kind: 'tanker' },
    { type: 52, kind: 'working' },
  ])('turns type $type into $kind', async ({ type, kind }) => {
    // Arrange
    const vessels = [buildVessel({ type })]

    // Act
    const [ship] = await fetchShipsFrom(vessels)

    // Assert
    expect(ship.kind).toBe(kind)
  })

  it.each([
    { name: 'the way it points', changes: {}, expected: 309 },
    { name: 'the way it moves', changes: { heading: 511 }, expected: 308.1 },
    {
      name: 'nothing',
      changes: { heading: undefined, cog: 360 },
      expected: null,
    },
  ])('uses $name as the heading', async ({ changes, expected }) => {
    // Arrange
    const vessels = [buildVessel(changes)]

    // Act
    const [ship] = await fetchShipsFrom(vessels)

    // Assert
    expect(ship.heading).toBe(expected)
  })

  it('treats an impossible speed as not moving', async () => {
    // Arrange
    const vessels = [buildVessel({ sog: 102.3 })]

    // Act
    const [ship] = await fetchShipsFrom(vessels)

    // Assert
    expect(ship.speed).toBe(0)
  })

  it('throws an error when Open Waters responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Busy', { status: 503 })) as typeof fetch

    // Act
    const act = () => fetchShips(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Open Waters responded with status 503')
  })
})
