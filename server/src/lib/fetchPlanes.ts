import { setTimeout as wait } from 'node:timers/promises'
import type { Plane } from '../types/plane'
import { adsbFiToPlanes } from './adsbFiToPlanes'
import type { AdsbFiResponse } from './adsbFiToPlanes'
import { fetchWithTimeout } from './fetchWithTimeout'

// adsb.fi only answers for circles up to 250 nautical miles across, so we ask for six
// that together cover our whole map (NZ_BOUNDS in client/src/lib/projection.ts):
// three rows of two. Each is [latitude, longitude] of its middle.
export const CIRCLE_MILES = 250
export const CIRCLES: [number, number][] = [
  [-36, 168.5],
  [-36, 176.5],
  [-41, 168.5],
  [-41, 176.5],
  [-46, 168.5],
  [-46, 176.5],
]

// adsb.fi allows one request a second, so we leave a little more than that between them.
const GAP_MS = 1100

// Asks adsb.fi for the planes around New Zealand.
// `fetchFunction` defaults to the real fetch with a time limit, and `pause` to a real
// wait. Tests pass in fake ones.
export async function fetchPlanes(
  fetchFunction: typeof fetch = fetchWithTimeout,
  pause: (ms: number) => Promise<unknown> = wait,
): Promise<Plane[]> {
  // A plane where two circles overlap is in both, so we keep each one once.
  const planes = new Map<string, Plane>()

  for (const [index, [latitude, longitude]] of CIRCLES.entries()) {
    if (index > 0) await pause(GAP_MS)

    const response = await fetchFunction(
      `https://opendata.adsb.fi/api/v2/lat/${latitude}/lon/${longitude}/dist/${CIRCLE_MILES}`,
    )

    // 429 means we've asked too often.
    if (!response.ok) {
      throw new Error(`adsb.fi responded with status ${response.status}`)
    }

    for (const plane of adsbFiToPlanes(
      (await response.json()) as AdsbFiResponse,
    )) {
      planes.set(plane.id, plane)
    }
  }

  return [...planes.values()]
}
