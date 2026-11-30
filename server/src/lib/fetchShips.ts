import type { Ship } from '../types/ship'
import { createFetchWithTimeout } from './fetchWithTimeout'
import { snapshotToShips } from './snapshotToShips'
import type { Snapshot } from './snapshotToShips'

const OPENSEAFEED_URL = 'https://api.openseafeed.com/v1/snapshot'

// The list covers the whole world (about 4 MB), so it gets longer than usual.
const THIRTY_SECONDS = 30_000
const fetchWithLongTimeout = createFetchWithTimeout(THIRTY_SECONDS)

// Asks OpenSeaFeed for every ship it knows, and gives back the ones around New Zealand.
// `fetchFunction` defaults to the real fetch with a time limit, and `getNow` to the real
// clock. Tests pass in fake ones.
export async function fetchShips(
  fetchFunction: typeof fetch = fetchWithLongTimeout,
  getNow: () => number = Date.now,
): Promise<Ship[]> {
  const response = await fetchFunction(OPENSEAFEED_URL)

  if (!response.ok) {
    throw new Error(`OpenSeaFeed responded with status ${response.status}`)
  }

  return snapshotToShips((await response.json()) as Snapshot, getNow())
}
