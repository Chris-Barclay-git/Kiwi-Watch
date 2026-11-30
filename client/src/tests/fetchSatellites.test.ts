import { describe, expect, it } from 'vitest'
import { fetchInternetSatellites, fetchSatellites } from '../lib/fetchSatellites'

describe('fetchSatellites', () => {
  it('asks the server for /api/satellites and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const satellites = [{ id: '25544' }]
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(satellites))
    }) as typeof fetch

    // Act
    const result = await fetchSatellites(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/satellites')
    expect(result).toEqual(satellites)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchSatellites(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})

describe('fetchInternetSatellites', () => {
  it('asks the server for /api/internet-satellites', async () => {
    // Arrange
    let requestedUrl = ''
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response('[]')
    }) as typeof fetch

    // Act
    await fetchInternetSatellites(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/internet-satellites')
  })
})
