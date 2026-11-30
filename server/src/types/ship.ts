// What kind of ship it is.
export type ShipKind = 'cargo' | 'tanker' | 'passenger' | 'fishing' | 'working'

// One ship, as our app sees it. This matches the Ship type in the client.
export interface Ship {
  id: string // its radio number (MMSI), e.g. "512009440"
  name: string
  kind: ShipKind
  country: string | null // where it's registered, e.g. "Panama"
  destination: string | null // what the crew typed in, e.g. "AUSYD"
  latitude: number
  longitude: number
  heading: number | null // the way it points, in degrees clockwise from north
  course: number | null // the way it's moving, which wind and currents can make different
  speed: number // knots
  seenAt: string // when it was at this position, ISO date string
}
