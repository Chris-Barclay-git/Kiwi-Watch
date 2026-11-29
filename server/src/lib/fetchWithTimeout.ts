const TEN_SECONDS = 10_000

// Makes a fetch that gives up after the given time, so a service that never answers
// can't leave our users waiting forever.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export function createFetchWithTimeout(
  timeoutMs: number,
  fetchFunction: typeof fetch = fetch,
): typeof fetch {
  return (input, init) =>
    fetchFunction(input, { ...init, signal: AbortSignal.timeout(timeoutMs) })
}

// The one we use for GeoNet and MetService.
export const fetchWithTimeout = createFetchWithTimeout(TEN_SECONDS)
