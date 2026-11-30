import { describe, expect, it } from 'vitest'
import { fetchShips } from '../lib/fetchShips'

const NOW = Date.parse('2026-11-30T00:00:00Z')
const MINUTE = 60_000

// Makes a cargo ship near New Zealand, where some parts can be changed.
function buildVessel(changes: Record<string, unknown> = {}) {
  return {
    mmsi: 229054000,
    lat: -34.73,
    lon: 173.99,
    sog: 13.1,
    cog: 308.1,
    hdg: 309,
    name: 'CMA CGM DUTCH HARBOR',
    type: 71,
    dest: 'AUSYD',
    ts: NOW - 5 * MINUTE,
    ...changes,
  }
}

function fetchShipsFrom(vessels: unknown[]) {
  const fakeFetch = (async () =>
    new Response(JSON.stringify({ vessels }))) as typeof fetch
  return fetchShips(fakeFetch, () => NOW)
}

describe('fetchShips', () => {
  it('returns ships in our shape', async () => {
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
        speed: 13.1,
        seenAt: '2026-11-29T23:55:00.000Z',
      },
    ])
  })

  it.each([
    { name: 'far from New Zealand', changes: { lat: 51.7, lon: 5.06 } },
    { name: 'without a position', changes: { lat: undefined } },
    { name: 'without a name', changes: { name: ' ' } },
    { name: 'of unknown type', changes: { type: undefined } },
    { name: 'that are sailing boats', changes: { type: 36 } },
    { name: 'that are pleasure boats', changes: { type: 37 } },
    { name: 'not heard from for an hour', changes: { ts: NOW - 61 * MINUTE } },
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
    { name: 'the way it moves', changes: { hdg: 511 }, expected: 308.1 },
    { name: 'nothing', changes: { hdg: 511, cog: 360 }, expected: null },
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

  it('throws an error when OpenSeaFeed responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Busy', { status: 503 })) as typeof fetch

    // Act
    const act = () => fetchShips(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('OpenSeaFeed responded with status 503')
  })
})
