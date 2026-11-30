import { describe, expect, it } from 'vitest'
import { fetchCelestrakCsv } from '../lib/fetchCelestrakCsv'

function makeFakeFetch(body: string, status = 200): typeof fetch {
  return (async () => new Response(body, { status })) as typeof fetch
}

describe('fetchCelestrakCsv', () => {
  it('returns the list', async () => {
    // Arrange
    const csv = 'OBJECT_NAME,NORAD_CAT_ID\nISS (ZARYA),25544\n'

    // Act
    const result = await fetchCelestrakCsv(
      'https://example.com',
      makeFakeFetch(csv),
    )

    // Assert
    expect(result).toBe(csv)
  })

  it.each([
    { name: 'a failure status', body: '', status: 403, error: 'status 403' },
    { name: 'a message', body: 'No GP data', status: 200, error: 'not a list' },
  ])('throws an error for $name', async ({ body, status, error }) => {
    // Arrange
    const fakeFetch = makeFakeFetch(body, status)

    // Act
    const act = () => fetchCelestrakCsv('https://example.com', fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow(error)
  })
})
