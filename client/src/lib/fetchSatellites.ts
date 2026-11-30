import type { Satellite } from '../types/satellite'

// Asks our own server for the satellites and their orbits.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchSatellites(
  fetchFunction: typeof fetch = fetch,
): Promise<Satellite[]> {
  const response = await fetchFunction('/api/satellites')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as Satellite[]
}
