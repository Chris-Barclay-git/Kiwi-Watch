import type { Volcano } from '../types/volcano'

// Asks our own server for the volcanoes and their alert levels.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchVolcanoes(
  fetchFunction: typeof fetch = fetch,
): Promise<Volcano[]> {
  const response = await fetchFunction('/api/volcanoes')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as Volcano[]
}
