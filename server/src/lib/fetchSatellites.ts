import type { Satellite } from '../types/satellite'
import { celestrakToSatellites } from './celestrakToSatellites'
import { fetchWithTimeout } from './fetchWithTimeout'

// The "visual" group is the brightest objects in orbit, including both space stations.
const ORBITS_URL =
  'https://celestrak.org/NORAD/elements/gp.php?GROUP=visual&FORMAT=csv'
const CATALOGUE_URL =
  'https://celestrak.org/satcat/records.php?GROUP=visual&FORMAT=csv'

async function fetchCsv(
  url: string,
  fetchFunction: typeof fetch,
): Promise<string> {
  const response = await fetchFunction(url)

  if (!response.ok) {
    throw new Error(`CelesTrak responded with status ${response.status}`)
  }

  // Their messages (e.g. "no data found") also arrive as a normal page, so check it's our list.
  const text = await response.text()
  if (!text.startsWith('OBJECT_NAME,')) {
    throw new Error('CelesTrak sent something that is not a list')
  }
  return text
}

// Asks CelesTrak for the brightest objects in orbit.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchSatellites(
  fetchFunction: typeof fetch = fetchWithTimeout,
): Promise<Satellite[]> {
  // One at a time: if the first fails, their rules say to stop asking.
  const orbitsCsv = await fetchCsv(ORBITS_URL, fetchFunction)
  const catalogueCsv = await fetchCsv(CATALOGUE_URL, fetchFunction)

  return celestrakToSatellites(orbitsCsv, catalogueCsv)
}
