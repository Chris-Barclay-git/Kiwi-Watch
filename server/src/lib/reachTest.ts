// TEMPORARY: checks which outside services answer this server, and for plane sources,
// how many planes they see over our map and how fresh their positions are.
// Some services block cloud servers, so this is run once on the live site, then removed.

import { createFetchWithTimeout } from './fetchWithTimeout'

const fetchWithTimeout = createFetchWithTimeout(15_000)

// The same box as the client's map (NZ_BOUNDS in client/src/lib/projection.ts).
const BOUNDS = { north: -33.5, south: -48.5, west: 165.5, east: 179.5 }

interface Target {
  name: string
  url: string
  kind: 'planes' | 'other'
  init?: RequestInit
}

// Each plane source is asked for a 250 nautical mile circle around the middle of NZ.
const TARGETS: Target[] = [
  {
    name: 'adsb.lol',
    url: 'https://api.adsb.lol/v2/lat/-41/lon/173/dist/250',
    kind: 'planes',
  },
  {
    name: 'airplanes.live',
    url: 'https://api.airplanes.live/v2/point/-41/173/250',
    kind: 'planes',
  },
  {
    name: 'adsb.fi',
    url: 'https://opendata.adsb.fi/api/v2/lat/-41/lon/173/dist/250',
    kind: 'planes',
  },
  {
    name: 'CelesTrak (just the space station)',
    url: 'https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=csv',
    kind: 'other',
  },
  {
    name: 'OpenSky (planes, not logged in)',
    url: 'https://opensky-network.org/api/states/all?lamin=-42&lomin=172&lamax=-41&lomax=173',
    kind: 'other',
  },
  {
    name: 'OpenSky (login page)',
    url: 'https://auth.opensky-network.org/auth/realms/opensky-network/.well-known/openid-configuration',
    kind: 'other',
  },
]

export interface PlaneSummary {
  onMap: number // planes with a position inside our map
  medianAgeSeconds: number | null // how old a typical position is
  oldestAgeSeconds: number | null
}

interface Aircraft {
  lat?: number
  lon?: number
  seen_pos?: number // seconds since its position was last heard
}

// Counts the planes over our map, and how old their positions are.
// Most sources call the list "ac", and adsb.fi calls it "aircraft".
export function summarisePlanes(response: {
  ac?: Aircraft[]
  aircraft?: Aircraft[]
}): PlaneSummary {
  const ages = (response.ac ?? response.aircraft ?? [])
    .filter(
      ({ lat, lon }) =>
        lat !== undefined &&
        lon !== undefined &&
        lat <= BOUNDS.north &&
        lat >= BOUNDS.south &&
        lon >= BOUNDS.west &&
        lon <= BOUNDS.east,
    )
    .map(({ seen_pos }) => seen_pos ?? 0)
    .sort((a, b) => a - b)

  return {
    onMap: ages.length,
    medianAgeSeconds:
      ages.length > 0 ? ages[Math.floor(ages.length / 2)] : null,
    oldestAgeSeconds: ages.length > 0 ? ages[ages.length - 1] : null,
  }
}

async function tryTarget(target: Target) {
  const start = Date.now()
  try {
    const response = await fetchWithTimeout(target.url, target.init)
    const result = {
      name: target.name,
      answered: true,
      status: response.status,
      ms: Date.now() - start,
    }
    if (target.kind === 'planes' && response.ok) {
      return { ...result, planes: summarisePlanes(await response.json()) }
    }
    return result
  } catch (error) {
    return {
      name: target.name,
      answered: false,
      problem: (error as Error).name, // e.g. "TimeoutError"
      ms: Date.now() - start,
    }
  }
}

// Tries every target at once.
export async function runReachTest() {
  return {
    checkedAt: new Date().toISOString(),
    results: await Promise.all(TARGETS.map(tryTarget)),
  }
}
