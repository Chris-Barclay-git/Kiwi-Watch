import type { TidesResult } from '../types/tide'

// Asks our own server for the tides at each port.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchTides(
  fetchFunction: typeof fetch = fetch,
): Promise<TidesResult> {
  const response = await fetchFunction('/api/tides')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as TidesResult
}
