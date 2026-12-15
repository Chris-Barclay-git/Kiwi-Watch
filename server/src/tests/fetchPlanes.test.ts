import { describe, expect, it } from 'vitest'
import { fetchPlanes } from '../lib/fetchPlanes'

// Makes a plane in OpenSky's list form, where some places can be changed.
function buildState(changes: Record<number, unknown> = {}): unknown[] {
  const state: unknown[] = [
    'c8200a', // 0: id
    'ANZ625M ', // 1: callsign, padded with spaces
    'New Zealand', // 2: country
    1795993418, // 3: time of position
    1795993418, // 4
    172.0365, // 5: longitude
    -43.8067, // 6: latitude
    3352.8, // 7: altitude
    false, // 8: on the ground
    136, // 9: speed
    55.17, // 10: heading
  ]
  for (const [place, value] of Object.entries(changes)) {
    state[Number(place)] = value
  }
  return state
}

function makeFakeFetch(states: unknown[][] | null): typeof fetch {
  return (async () => new Response(JSON.stringify({ states }))) as typeof fetch
}

describe('fetchPlanes', () => {
  it('returns planes in our shape', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch([buildState()])

    // Act
    const planes = await fetchPlanes(fakeFetch)

    // Assert
    expect(planes).toEqual([
      {
        id: 'c8200a',
        callsign: 'ANZ625M',
        country: 'New Zealand',
        latitude: -43.8067,
        longitude: 172.0365,
        heading: 55.17,
        speed: 136,
        altitude: 3352.8,
        seenAt: '2026-11-29T23:03:38.000Z',
      },
    ])
  })

  it.each([
    { name: 'on the ground', changes: { 8: true } },
    { name: 'without a latitude', changes: { 6: null } },
    { name: 'without a longitude', changes: { 5: null } },
    { name: 'without a time', changes: { 3: null } },
  ])('leaves out planes $name', async ({ changes }) => {
    // Arrange
    const fakeFetch = makeFakeFetch([buildState(changes)])

    // Act
    const planes = await fetchPlanes(fakeFetch)

    // Assert
    expect(planes).toEqual([])
  })

  it('keeps a plane with no heading, speed, altitude or callsign', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch([
      buildState({ 1: null, 7: null, 9: null, 10: null }),
    ])

    // Act
    const [plane] = await fetchPlanes(fakeFetch)

    // Assert
    expect(plane).toMatchObject({
      callsign: null,
      altitude: null,
      speed: null,
      heading: null,
    })
  })

  it('returns an empty list when there are no planes', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(null)

    // Act
    const planes = await fetchPlanes(fakeFetch)

    // Assert
    expect(planes).toEqual([])
  })

  it('throws an error when OpenSky says we have asked too often', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Too many requests', { status: 429 })) as typeof fetch

    // Act
    const act = () => fetchPlanes(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('OpenSky responded with status 429')
  })

  it('sends the login token when there is one', async () => {
    // Arrange
    let sentHeaders: HeadersInit | undefined
    const fakeFetch = (async (_url: string, init?: RequestInit) => {
      sentHeaders = init?.headers
      return new Response(JSON.stringify({ states: [] }))
    }) as typeof fetch

    // Act
    await fetchPlanes(fakeFetch, async () => 'token-1')

    // Assert
    expect(sentHeaders).toEqual({ Authorization: 'Bearer token-1' })
  })

  it('sends no login without one', async () => {
    // Arrange
    let sentHeaders: HeadersInit | undefined
    const fakeFetch = (async (_url: string, init?: RequestInit) => {
      sentHeaders = init?.headers
      return new Response(JSON.stringify({ states: [] }))
    }) as typeof fetch

    // Act
    await fetchPlanes(fakeFetch)

    // Assert
    expect(sentHeaders).toEqual({})
  })
})
