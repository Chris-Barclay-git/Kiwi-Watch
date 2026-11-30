import type { Ship } from '../types/ship'

// Asks our own server for the ships around New Zealand.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchShips(
  fetchFunction: typeof fetch = fetch,
): Promise<Ship[]> {
  const response = await fetchFunction('/api/ships')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as Ship[]
}
