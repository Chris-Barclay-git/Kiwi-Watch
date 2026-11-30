export type TideKind = 'high' | 'low'

// One high or low tide.
export interface Tide {
  time: string // ISO date string
  height: number // metres
  kind: TideKind
}

// Which of the map's islands a port is on.
export type IslandName = 'North Island' | 'South Island'

export interface Port {
  id: string
  name: string
  island: IslandName
  latitude: number
  longitude: number
}

// A port and its next few tides. This matches the PortTides type in the client.
export interface PortTides extends Port {
  tides: Tide[]
}

// What /api/tides sends back.
export interface TidesResult {
  ports: PortTides[]
  failedCount: number // how many ports we couldn't get
}
