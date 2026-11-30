import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net'

const TEN_SECONDS = 10_000

// Node only waits a quarter of a second for each try at connecting, which is too short
// to reach some services on the other side of the world.
const CONNECT_MS = 3_000
setDefaultAutoSelectFamilyAttemptTimeout(CONNECT_MS)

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
