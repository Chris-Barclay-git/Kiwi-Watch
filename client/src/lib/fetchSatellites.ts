import type { Satellite } from '../types/satellite'

async function fetchList(
  path: string,
  fetchFunction: typeof fetch,
): Promise<Satellite[]> {
  const response = await fetchFunction(path)

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as Satellite[]
}

// Asks our own server for the satellites in New Zealand's sky.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export function fetchSatellites(
  fetchFunction: typeof fetch = fetch,
): Promise<Satellite[]> {
  return fetchList('/api/satellites', fetchFunction)
}

// The same, but for the satellites that beam down the internet.
export function fetchInternetSatellites(
  fetchFunction: typeof fetch = fetch,
): Promise<Satellite[]> {
  return fetchList('/api/internet-satellites', fetchFunction)
}
