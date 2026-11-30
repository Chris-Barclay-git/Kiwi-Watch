import { describe, expect, it } from 'vitest'
import { createCache } from '../lib/createCache'
import { createCachedGetter } from '../lib/createCachedGetter'

const ONE_MINUTE = 60_000

describe('createCachedGetter, protecting the outside service', () => {
  it('shares one request between people asking at the same moment', async () => {
    // Arrange
    let requests = 0
    const getValue = createCachedGetter(
      async () => ++requests,
      createCache<number>(ONE_MINUTE),
    )

    // Act
    const results = await Promise.all([getValue(), getValue(), getValue()])

    // Assert
    expect(results).toEqual([1, 1, 1])
    expect(requests).toBe(1)
  })

  it('does not ask again too soon after a failure', async () => {
    // Arrange
    let now = 0
    let requests = 0
    const getValue = createCachedGetter(
      async (): Promise<number> => {
        requests++
        throw new Error('Too many requests')
      },
      createCache<number>(ONE_MINUTE),
      { retryAfterMs: ONE_MINUTE, getNow: () => now },
    )

    // Act
    await expect(getValue()).rejects.toThrow('Too many requests')
    now = ONE_MINUTE - 1
    await expect(getValue()).rejects.toThrow('Too many requests')

    // Assert
    expect(requests).toBe(1)
  })

  it('asks again once the wait is over', async () => {
    // Arrange
    let now = 0
    let requests = 0
    const getValue = createCachedGetter(
      async () => {
        requests++
        if (requests === 1) throw new Error('Too many requests')
        return 'worked'
      },
      createCache<string>(ONE_MINUTE),
      { retryAfterMs: ONE_MINUTE, getNow: () => now },
    )

    // Act
    await expect(getValue()).rejects.toThrow('Too many requests')
    now = ONE_MINUTE
    const result = await getValue()

    // Assert
    expect(result).toBe('worked')
  })
})
