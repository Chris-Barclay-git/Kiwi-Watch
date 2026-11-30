import type { SatelliteGroup } from '../data/satelliteGroups'
import type { Satellite } from '../types/satellite'
import { parseCsv } from './parseCsv'

// Full names for CelesTrak's short owner codes. CIS covers the Soviet Union too.
// An owner that isn't here is left blank.
const OWNER_NAMES: Record<string, string> = {
  ARGN: 'Argentina',
  AUS: 'Australia',
  BRAZ: 'Brazil',
  CA: 'Canada',
  CIS: 'Russia or the former Soviet Union',
  ESA: 'European Space Agency',
  EUME: 'EUMETSAT (Europe)',
  FR: 'France',
  GER: 'Germany',
  IND: 'India',
  INDO: 'Indonesia',
  IRID: 'Iridium (company)',
  ISS: 'International',
  IT: 'Italy',
  JPN: 'Japan',
  PRC: 'China',
  SING: 'Singapore',
  SKOR: 'Republic of Korea',
  SPN: 'Spain',
  UAE: 'United Arab Emirates',
  UK: 'United Kingdom',
  US: 'United States',
}

// Joins CelesTrak's two lists for a group: the orbits, and who owns each satellite.
export function celestrakToSatellites(
  group: SatelliteGroup,
  orbitsCsv: string,
  catalogueCsv: string,
): Satellite[] {
  const catalogue = new Map(
    parseCsv(catalogueCsv).map((row) => [row.NORAD_CAT_ID, row]),
  )

  return parseCsv(orbitsCsv)
    .filter(({ NORAD_CAT_ID }) => group.onlyIds?.includes(NORAD_CAT_ID) ?? true)
    .map((orbit) => {
      const ownerCode = catalogue.get(orbit.NORAD_CAT_ID)?.OWNER ?? ''
      return {
        id: orbit.NORAD_CAT_ID,
        name: orbit.OBJECT_NAME,
        purpose: group.purpose,
        owner: OWNER_NAMES[ownerCode] ?? null,
        orbit,
      }
    })
}
