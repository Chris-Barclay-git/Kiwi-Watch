import type { Plane } from '../types/plane'

// OpenSky sends each plane as a list, not an object. These are the places we read:
// https://openskynetwork.github.io/opensky-api/rest.html
const ID = 0
const CALLSIGN = 1
const COUNTRY = 2
const TIME_OF_POSITION = 3
const LONGITUDE = 5
const LATITUDE = 6
const ALTITUDE = 7
const ON_GROUND = 8
const SPEED = 9
const HEADING = 10

export interface OpenSkyResponse {
  states: unknown[][] | null // null when there are no planes
}

function toNumber(value: unknown): number | null {
  return typeof value === 'number' ? value : null
}

function stateToPlane(state: unknown[]): Plane | null {
  const latitude = toNumber(state[LATITUDE])
  const longitude = toNumber(state[LONGITUDE])
  const seenAt = toNumber(state[TIME_OF_POSITION])

  // Without a position there's nothing to draw, and parked planes aren't interesting.
  if (latitude === null || longitude === null || seenAt === null) return null
  if (state[ON_GROUND] === true) return null

  return {
    id: String(state[ID]),
    callsign: String(state[CALLSIGN] ?? '').trim() || null,
    country: String(state[COUNTRY]),
    latitude,
    longitude,
    heading: toNumber(state[HEADING]),
    speed: toNumber(state[SPEED]),
    altitude: toNumber(state[ALTITUDE]),
    seenAt: new Date(seenAt * 1000).toISOString(),
  }
}

// Turns OpenSky's response into the planes in the air.
export function openSkyToPlanes(response: OpenSkyResponse): Plane[] {
  return (response.states ?? [])
    .map(stateToPlane)
    .filter((plane): plane is Plane => plane !== null)
}
