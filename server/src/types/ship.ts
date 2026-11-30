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
  heading: number | null // degrees clockwise from north
  speed: number // knots
  seenAt: string // when it was at this position, ISO date string
}
