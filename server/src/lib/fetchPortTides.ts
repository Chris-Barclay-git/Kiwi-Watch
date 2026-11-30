import type { Port, Tide } from '../types/tide'
import { fetchWithTimeout } from './fetchWithTimeout'
import { parseTideCsv } from './parseTideCsv'

const FOLDER_URL = 'https://static.charts.linz.govt.nz/tide-tables/maj-ports/csv'
const TWO_WEEKS = 14 * 24 * 60 * 60_000

function nzYear(moment: number): number {
  return Number(
    new Date(moment).toLocaleString('en-NZ', {
      timeZone: 'Pacific/Auckland',
      year: 'numeric',
    }),
  )
}

async function fetchYear(
  port: Port,
  year: number,
  fetchFunction: typeof fetch,
): Promise<string> {
  const fileName = encodeURIComponent(`${port.name} ${year}.csv`)
  const response = await fetchFunction(`${FOLDER_URL}/${fileName}`)

  if (!response.ok) {
    throw new Error(
      `LINZ responded with status ${response.status} for ${port.name} ${year}`,
    )
  }
  return response.text()
}

// Gets a port's tides for this year, and next year too when it's nearly here.
// `fetchFunction` defaults to the real fetch with a time limit, and `getNow` to the real
// clock. Tests pass in fake ones.
export async function fetchPortTides(
  port: Port,
  fetchFunction: typeof fetch = fetchWithTimeout,
  getNow: () => number = Date.now,
): Promise<Tide[]> {
  const now = getNow()
  const years = new Set([nzYear(now), nzYear(now + TWO_WEEKS)])

  const files = await Promise.all(
    [...years].map((year) => fetchYear(port, year, fetchFunction)),
  )

  const tides = parseTideCsv(...files)
  if (tides.length === 0) {
    throw new Error(`LINZ sent no tides for ${port.name}`)
  }
  return tides
}
