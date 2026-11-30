import { describe, expect, it } from 'vitest'
import { fetchPlanes } from '../lib/fetchPlanes'

describe('fetchPlanes', () => {
  it('asks the server for /api/planes and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const planes = [{ id: 'c8200a' }]
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(planes))
    }) as typeof fetch

    // Act
    const result = await fetchPlanes(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/planes')
    expect(result).toEqual(planes)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchPlanes(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})
