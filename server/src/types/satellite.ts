// What kind of thing is orbiting. Rockets here are empty stages left over from launches.
export type SatelliteKind = 'station' | 'satellite' | 'rocket' | 'debris'

// One object in orbit, as our app sees it. This matches the Satellite type in the client.
export interface Satellite {
  id: string // its catalogue number, e.g. "25544" for the space station
  name: string
  kind: SatelliteKind
  owner: string | null // e.g. "Japan"
  orbit: Record<string, string> // the numbers needed to work out where it is
}
