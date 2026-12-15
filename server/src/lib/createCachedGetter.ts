// What a cache must be able to do. createCache and createDatabaseCache both do it.
// It may need to wait (e.g. for the database), so either can give back a promise.
interface Cache<T> {
  get(): T | null | Promise<T | null>
  set(value: T): void | Promise<void>
}

interface Options {
  retryAfterMs?: number // after a failure, how long to wait before asking again
  getNow?: () => number // the clock. Tests pass in a fake one.
}

// Builds a function that gets something (quakes, warnings...) using the cache when it can.
// 1. If the cache holds a fresh value, return that. The outside service isn't called.
// 2. Otherwise fetch a fresh value, save it in the cache, and return it.
// People asking at the same moment share one request, and after a failure we can
// leave the outside service alone for a while.
export function createCachedGetter<T>(
  fetchFresh: () => Promise<T>,
  cache: Cache<T>,
  { retryAfterMs = 0, getNow = Date.now }: Options = {},
) {
  let requestInProgress: Promise<T> | null = null
  let lastFailure: { error: unknown; at: number } | null = null

  async function fetchAndSave(): Promise<T> {
    try {
      const freshValue = await fetchFresh()
      await cache.set(freshValue)
      lastFailure = null
      return freshValue
    } catch (error) {
      lastFailure = { error, at: getNow() }
      throw error
    } finally {
      requestInProgress = null
    }
  }

  return async function getCached(): Promise<T> {
    const cachedValue = await cache.get()
    if (cachedValue !== null) return cachedValue

    if (lastFailure && getNow() - lastFailure.at < retryAfterMs) {
      throw lastFailure.error
    }

    requestInProgress ??= fetchAndSave()
    return requestInProgress
  }
}
