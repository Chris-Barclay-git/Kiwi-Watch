// What a satellite is for.
export type SatellitePurpose =
  | 'station'
  | 'weather'
  | 'earth'
  | 'science'
  | 'navigation'
  | 'phone'
  | 'internet'
  | 'other'

// One satellite, as our app sees it. This matches the Satellite type in the client.
export interface Satellite {
  id: string // its catalogue number, e.g. "25544" for the space station
  name: string
  purpose: SatellitePurpose
  owner: string | null // e.g. "Japan"
  orbit: Record<string, string> // the numbers needed to work out where it is
}
