import type { Satellite, SatelliteKind } from '../types/satellite'
import { parseCsv } from './parseCsv'

// The crewed space stations: the ISS and China's Tiangong.
const STATION_IDS = ['25544', '48274']

// Full names for CelesTrak's short owner codes. CIS covers the Soviet Union too.
const OWNER_NAMES: Record<string, string> = {
  ARGN: 'Argentina',
  CA: 'Canada',
  CIS: 'Russia or the former Soviet Union',
  ESA: 'European Space Agency',
  FR: 'France',
  IND: 'India',
  ISS: 'International',
  IT: 'Italy',
  JPN: 'Japan',
  PRC: 'China',
  US: 'United States',
}

function toKind(id: string, objectType: string | undefined): SatelliteKind {
  if (STATION_IDS.includes(id)) return 'station'
  if (objectType === 'R/B') return 'rocket'
  if (objectType === 'DEB') return 'debris'
  return 'satellite'
}

// Joins CelesTrak's two lists: the orbits, and who owns each object.
export function celestrakToSatellites(
  orbitsCsv: string,
  catalogueCsv: string,
): Satellite[] {
  const catalogue = new Map(
    parseCsv(catalogueCsv).map((row) => [row.NORAD_CAT_ID, row]),
  )

  return parseCsv(orbitsCsv).map((orbit) => {
    const id = orbit.NORAD_CAT_ID
    const details = catalogue.get(id)
    return {
      id,
      name: orbit.OBJECT_NAME,
      kind: toKind(id, details?.OBJECT_TYPE),
      owner: OWNER_NAMES[details?.OWNER ?? ''] ?? null,
      orbit,
    }
  })
}
