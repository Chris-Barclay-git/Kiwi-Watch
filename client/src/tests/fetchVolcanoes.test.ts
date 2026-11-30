import { describe, expect, it } from 'vitest'
import { fetchVolcanoes } from '../lib/fetchVolcanoes'

describe('fetchVolcanoes', () => {
  it('asks the server for /api/volcanoes and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const volcanoes = [{ id: 'taupo' }]
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(volcanoes))
    }) as typeof fetch

    // Act
    const result = await fetchVolcanoes(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/volcanoes')
    expect(result).toEqual(volcanoes)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchVolcanoes(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})
