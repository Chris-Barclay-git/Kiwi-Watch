import { describe, expect, it } from 'vitest'
import { createFetchWithTimeout } from '../lib/fetchWithTimeout'

describe('createFetchWithTimeout', () => {
  it('gives back the answer when it comes in time', async () => {
    // Arrange
    const fakeFetch = (async () => new Response('hello')) as typeof fetch
    const fetchWithTimeout = createFetchWithTimeout(1000, fakeFetch)

    // Act
    const response = await fetchWithTimeout('https://example.com')

    // Assert
    expect(await response.text()).toBe('hello')
  })

  it('gives up when the answer never comes', async () => {
    // Arrange: like the real fetch, this only ends when it is told to stop
    const fakeFetch = ((_url: string, init?: RequestInit) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(init.signal?.reason),
        )
      })) as typeof fetch
    const fetchWithTimeout = createFetchWithTimeout(5, fakeFetch)

    // Act
    const act = () => fetchWithTimeout('https://example.com')

    // Assert
    await expect(act()).rejects.toThrow('timeout')
  })

  it('keeps the other options, such as headers', async () => {
    // Arrange
    let sentInit: RequestInit | undefined
    const fakeFetch = (async (_url: string, init?: RequestInit) => {
      sentInit = init
      return new Response('')
    }) as typeof fetch
    const fetchWithTimeout = createFetchWithTimeout(1000, fakeFetch)

    // Act
    await fetchWithTimeout('https://example.com', {
      headers: { Accept: 'text/plain' },
    })

    // Assert
    expect(sentInit?.headers).toEqual({ Accept: 'text/plain' })
  })
})
