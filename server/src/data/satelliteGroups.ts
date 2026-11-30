import type { SatellitePurpose } from '../types/satellite'

// CelesTrak's group with every working satellite in it.
export const ALL_SATELLITES_GROUP = 'active'

// Smaller groups, which tell us what some of the satellites are for.
// A satellite in two groups counts as the first one.
export const PURPOSE_GROUPS: { name: string; purpose: SatellitePurpose }[] = [
  { name: 'weather', purpose: 'weather' },
  { name: 'resource', purpose: 'earth' },
  { name: 'science', purpose: 'science' },
  { name: 'gps-ops', purpose: 'navigation' },
  { name: 'iridium-next', purpose: 'phone' },
]

// The space stations. Everything else in their group is docked to one of them.
export const ISS_ID = '25544'
export const STATION_IDS = [ISS_ID, '48274']

// Big families of satellites that beam down the internet, by how their names start.
export const INTERNET_NAMES = [
  'STARLINK',
  'ONEWEB',
  'KUIPER',
  'QIANFAN',
  'HULIANWANG',
]
