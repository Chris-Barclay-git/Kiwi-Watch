import { describe, expect, it } from 'vitest'
import { fetchShips } from '../lib/fetchShips'

describe('fetchShips', () => {
  it('asks the server for /api/ships and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const ships = [{ id: '229054000' }]
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(ships))
    }) as typeof fetch

    // Act
    const result = await fetchShips(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/ships')
    expect(result).toEqual(ships)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchShips(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})
