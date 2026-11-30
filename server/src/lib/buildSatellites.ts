import { INTERNET_NAMES, STATION_IDS } from '../data/satelliteGroups'
import { SATELLITE_OWNERS } from '../data/satelliteOwners'
import type { Satellite, SatellitePurpose } from '../types/satellite'
import { parseCsv } from './parseCsv'

function toPurpose(
  id: string,
  name: string,
  purposes: Map<string, SatellitePurpose>,
): SatellitePurpose {
  if (STATION_IDS.includes(id)) return 'station'
  if (INTERNET_NAMES.some((start) => name.startsWith(start))) return 'internet'
  return purposes.get(id) ?? 'other'
}

// Joins CelesTrak's lists: the orbits, who owns each satellite, and what some are for.
export function buildSatellites(
  orbitsCsv: string,
  catalogueCsv: string,
  purposes: Map<string, SatellitePurpose>, // by catalogue number
): Satellite[] {
  const ownerCodes = new Map(
    parseCsv(catalogueCsv).map((row) => [row.NORAD_CAT_ID, row.OWNER]),
  )

  return parseCsv(orbitsCsv).map((orbit) => {
    const id = orbit.NORAD_CAT_ID
    const name = orbit.OBJECT_NAME
    return {
      id,
      name,
      purpose: toPurpose(id, name, purposes),
      owner: SATELLITE_OWNERS[ownerCodes.get(id) ?? ''] ?? null,
      orbit,
    }
  })
}
