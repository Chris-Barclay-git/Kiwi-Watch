import type { Ship } from '../types/ship'
import { fetchWithTimeout } from './fetchWithTimeout'
import { openWatersToShips } from './openWatersToShips'
import type { OpenWatersResponse } from './openWatersToShips'

// Open Waters only answers for smaller areas, so we ask for the map in three strips.
// Together they are the same box as the client's map (NZ_BOUNDS in projection.ts).
// Each one is: south, west, north, east.
const STRIPS = [
  '-38.5,165.5,-33.5,179.5',
  '-43.5,165.5,-38.5,179.5',
  '-48.5,165.5,-43.5,179.5',
]

async function fetchStrip(
  strip: string,
  fetchFunction: typeof fetch,
): Promise<OpenWatersResponse> {
  const response = await fetchFunction(
    `https://ais.openwaters.io/v1/vessels?bbox=${strip}&max_age=30m`,
  )

  if (!response.ok) {
    throw new Error(`Open Waters responded with status ${response.status}`)
  }
  return (await response.json()) as OpenWatersResponse
}

// Asks Open Waters for the ships around New Zealand.
// `fetchFunction` defaults to the real fetch with a time limit, and `getNow` to the real
// clock. Tests pass in fake ones.
export async function fetchShips(
  fetchFunction: typeof fetch = fetchWithTimeout,
  getNow: () => number = Date.now,
): Promise<Ship[]> {
  const responses = await Promise.all(
    STRIPS.map((strip) => fetchStrip(strip, fetchFunction)),
  )

  // A ship right on the line between two strips could be in both.
  const ships = new Map<string, Ship>()
  for (const response of responses) {
    for (const ship of openWatersToShips(response, getNow())) {
      ships.set(ship.id, ship)
    }
  }
  return [...ships.values()]
}
