// One plane in the air, as our app sees it. This matches the Plane type in the client.
export interface Plane {
  id: string // the plane's own radio address, e.g. "c81d0e"
  callsign: string | null // e.g. "ANZ625M"
  country: string | null // where it's registered, e.g. "New Zealand", or null if unknown
  latitude: number
  longitude: number
  heading: number | null // degrees clockwise from north
  speed: number | null // metres per second over the ground
  altitude: number | null // metres
  seenAt: string // when it was at this position, ISO date string
}
