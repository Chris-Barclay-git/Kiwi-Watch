import { describe, expect, it } from 'vitest'
import { fetchVolcanoes } from '../lib/fetchVolcanoes'
import type { GeoNetVolcanoResponse } from '../types/geonet'

// Real volcanoes from GeoNet's /volcano/val response, used as test data.
const GEONET_BODY: GeoNetVolcanoResponse = {
  features: [
    {
      geometry: { coordinates: [175.896, -38.784] },
      properties: {
        volcanoID: 'taupo',
        volcanoTitle: 'Taupo',
        level: 0,
        activity: 'No volcanic unrest.',
        hazards: 'Volcanic environment hazards.',
      },
    },
    {
      geometry: { coordinates: [177.183, -37.521] },
      properties: {
        volcanoID: 'whiteisland',
        volcanoTitle: 'White Island',
        level: 2,
        activity: 'Moderate to heightened volcanic unrest.',
        hazards:
          'Volcanic unrest hazards, potential for eruption hazards.',
      },
    },
  ],
}

describe('fetchVolcanoes', () => {
  it('returns the volcanoes in our shape, highest alert level first', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response(JSON.stringify(GEONET_BODY))) as typeof fetch

    // Act
    const volcanoes = await fetchVolcanoes(fakeFetch)

    // Assert
    expect(volcanoes.map((volcano) => volcano.id)).toEqual([
      'whiteisland',
      'taupo',
    ])
    expect(volcanoes[0]).toEqual({
      id: 'whiteisland',
      name: 'White Island',
      level: 2,
      activity: 'Moderate to heightened volcanic unrest.',
      hazards: 'Volcanic unrest hazards, potential for eruption hazards.',
      latitude: -37.521,
      longitude: 177.183,
    })
  })

  it('asks the GeoNet volcano URL for version 2 of the data', async () => {
    // Arrange
    let requestedUrl = ''
    let requestedHeaders: HeadersInit | undefined
    const fakeFetch = (async (url: string, options?: RequestInit) => {
      requestedUrl = url
      requestedHeaders = options?.headers
      return new Response(JSON.stringify(GEONET_BODY))
    }) as typeof fetch

    // Act
    await fetchVolcanoes(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('https://api.geonet.org.nz/volcano/val')
    expect(requestedHeaders).toEqual({
      Accept: 'application/vnd.geo+json;version=2',
    })
  })

  it('throws an error when GeoNet responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Service unavailable', { status: 503 })) as typeof fetch

    // Act
    const act = () => fetchVolcanoes(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('GeoNet responded with status 503')
  })
})
