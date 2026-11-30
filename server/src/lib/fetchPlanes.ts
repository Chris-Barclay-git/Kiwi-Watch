import type { Plane } from '../types/plane'
import { fetchWithTimeout } from './fetchWithTimeout'
import { openSkyToPlanes } from './openSkyToPlanes'
import type { OpenSkyResponse } from './openSkyToPlanes'

// The same box as the client's map (NZ_BOUNDS in client/src/lib/projection.ts).
const OPENSKY_URL =
  'https://opensky-network.org/api/states/all?lamin=-48.5&lomin=165.5&lamax=-33.5&lomax=179.5'

// Asks OpenSky for the planes around New Zealand.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchPlanes(
  fetchFunction: typeof fetch = fetchWithTimeout,
): Promise<Plane[]> {
  const response = await fetchFunction(OPENSKY_URL)

  // 429 means we've used up today's requests.
  if (!response.ok) {
    throw new Error(`OpenSky responded with status ${response.status}`)
  }

  return openSkyToPlanes((await response.json()) as OpenSkyResponse)
}
