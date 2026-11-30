import type { GeoNetVolcanoResponse } from '../types/geonet'
import type { Volcano } from '../types/volcano'
import { fetchWithTimeout } from './fetchWithTimeout'
import { geonetToVolcanoes } from './geonetToVolcanoes'

const GEONET_VOLCANO_URL = 'https://api.geonet.org.nz/volcano/val'
// Asks GeoNet for version 2 of its data, which is the shape our types describe.
const GEONET_ACCEPT_HEADER = 'application/vnd.geo+json;version=2'

// Asks GeoNet for every volcano's alert level and gives them back in our own shape.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchVolcanoes(
  fetchFunction: typeof fetch = fetchWithTimeout,
): Promise<Volcano[]> {
  const response = await fetchFunction(GEONET_VOLCANO_URL, {
    headers: { Accept: GEONET_ACCEPT_HEADER },
  })

  // If GeoNet says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`GeoNet responded with status ${response.status}`)
  }

  return geonetToVolcanoes((await response.json()) as GeoNetVolcanoResponse)
}
