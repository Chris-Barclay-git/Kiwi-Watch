import { ALL_SATELLITES_GROUP, PURPOSE_GROUPS } from './satelliteGroups'
import { catalogueUrl, orbitsUrl } from '../lib/fetchCelestrakCsv'

const HOUR = 60 * 60_000

export interface CelestrakList {
  name: string // what it's saved as in the database
  url: string
  // How long the server keeps using a saved copy. Our GitHub Action saves new copies twice
  // a day, so these leave room for a run or two to fail.
  maxAgeMs: number
}

// Every CelesTrak list the app uses.
export const ORBITS_ALL: CelestrakList = {
  name: 'orbits-all',
  url: orbitsUrl(ALL_SATELLITES_GROUP),
  maxAgeMs: 48 * HOUR, // orbits barely change in a day or two
}

export const OWNERS_ALL: CelestrakList = {
  name: 'catalogue-all',
  url: catalogueUrl(ALL_SATELLITES_GROUP),
  maxAgeMs: 7 * 24 * HOUR, // who owns a satellite hardly ever changes
}

export const PURPOSE_LISTS = PURPOSE_GROUPS.map(({ name, purpose }) => ({
  purpose,
  list: {
    name: `orbits-${name}`,
    url: orbitsUrl(name),
    maxAgeMs: 7 * 24 * HOUR,
  },
}))

export const CELESTRAK_LISTS: CelestrakList[] = [
  ORBITS_ALL,
  OWNERS_ALL,
  ...PURPOSE_LISTS.map(({ list }) => list),
]
