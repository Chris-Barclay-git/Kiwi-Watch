import type { Plane } from '../types/plane'

// Asks our own server for the planes around New Zealand.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchPlanes(
  fetchFunction: typeof fetch = fetch,
): Promise<Plane[]> {
  const response = await fetchFunction('/api/planes')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as Plane[]
}
