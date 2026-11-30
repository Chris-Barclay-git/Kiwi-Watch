import { describe, expect, it } from 'vitest'
import { fetchTides } from '../lib/fetchTides'

describe('fetchTides', () => {
  it('asks the server for /api/tides and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const tides = { ports: [], failedCount: 0 }
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(tides))
    }) as typeof fetch

    // Act
    const result = await fetchTides(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/tides')
    expect(result).toEqual(tides)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchTides(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})
