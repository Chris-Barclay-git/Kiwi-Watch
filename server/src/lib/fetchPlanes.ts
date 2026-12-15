import type { Plane } from '../types/plane'
import { fetchWithTimeout } from './fetchWithTimeout'
import { openSkyToPlanes } from './openSkyToPlanes'
import type { OpenSkyResponse } from './openSkyToPlanes'

// The same box as the client's map (NZ_BOUNDS in client/src/lib/projection.ts).
const OPENSKY_URL =
  'https://opensky-network.org/api/states/all?lamin=-48.5&lomin=165.5&lamax=-33.5&lomax=179.5'

// Asks OpenSky for the planes around New Zealand.
// `getToken` logs in to OpenSky, which gives us more requests a day and gets past its block
// on cloud servers. Without it, we ask without logging in.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchPlanes(
  fetchFunction: typeof fetch = fetchWithTimeout,
  getToken?: () => Promise<string>,
): Promise<Plane[]> {
  const headers: Record<string, string> = getToken
    ? { Authorization: `Bearer ${await getToken()}` }
    : {}
  const response = await fetchFunction(OPENSKY_URL, { headers })

  // 401 means the login didn't work, and 429 that we've used up today's requests.
  if (!response.ok) {
    throw new Error(`OpenSky responded with status ${response.status}`)
  }

  return openSkyToPlanes((await response.json()) as OpenSkyResponse)
}
