import type { SatelliteGroup } from '../data/satelliteGroups'
import type { Satellite } from '../types/satellite'
import { celestrakToSatellites } from './celestrakToSatellites'

export interface SatelliteSource {
  group: SatelliteGroup
  getOrbits: () => Promise<string>
  getCatalogue: () => Promise<string>
}

// Puts together the satellites in every group.
// One list at a time, and the first failure stops it: those are CelesTrak's rules.
export async function getSatellites(
  sources: SatelliteSource[],
): Promise<Satellite[]> {
  const satellites = new Map<string, Satellite>()

  for (const { group, getOrbits, getCatalogue } of sources) {
    const orbitsCsv = await getOrbits()
    const catalogueCsv = await getCatalogue()

    for (const satellite of celestrakToSatellites(
      group,
      orbitsCsv,
      catalogueCsv,
    )) {
      // A satellite in two groups counts as the first one.
      if (!satellites.has(satellite.id)) {
        satellites.set(satellite.id, satellite)
      }
    }
  }

  return [...satellites.values()]
}
