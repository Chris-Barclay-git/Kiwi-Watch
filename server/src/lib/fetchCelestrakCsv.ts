import { fetchWithTimeout } from './fetchWithTimeout'

// The addresses of CelesTrak's two lists for a group.
export function orbitsUrl(groupName: string): string {
  return `https://celestrak.org/NORAD/elements/gp.php?GROUP=${groupName}&FORMAT=csv`
}

export function catalogueUrl(groupName: string): string {
  return `https://celestrak.org/satcat/records.php?GROUP=${groupName}&FORMAT=csv`
}

// Downloads one of CelesTrak's lists.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchCelestrakCsv(
  url: string,
  fetchFunction: typeof fetch = fetchWithTimeout,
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
