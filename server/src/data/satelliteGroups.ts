import type { SatellitePurpose } from '../types/satellite'

export interface SatelliteGroup {
  name: string // CelesTrak's name for the group
  purpose: SatellitePurpose
  onlyIds?: string[] // when we don't want everything in the group
}

// The groups we show. A satellite in two groups counts as the first one.
export const SATELLITE_GROUPS: SatelliteGroup[] = [
  // The ISS and China's Tiangong. The rest of the group is docked to one of them.
  { name: 'stations', purpose: 'station', onlyIds: ['25544', '48274'] },
  { name: 'weather', purpose: 'weather' },
  { name: 'resource', purpose: 'earth' },
  { name: 'science', purpose: 'science' },
  { name: 'gps-ops', purpose: 'navigation' },
  { name: 'iridium-next', purpose: 'phone' },
]
