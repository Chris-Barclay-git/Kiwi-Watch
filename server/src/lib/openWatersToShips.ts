import { SHIP_COUNTRIES } from '../data/shipCountries'
import type { Ship, ShipKind } from '../types/ship'

const ONE_HOUR = 60 * 60_000

// The parts of Open Waters' response that we read. Much of it can be missing.
interface Vessel {
  // GeoJSON puts longitude FIRST, then latitude.
  geometry: { coordinates: [longitude: number, latitude: number] }
  properties: {
    mmsi: number
    name?: string
    type?: number
    sog?: number // speed in knots
    cog?: number // the way it's moving
    heading?: number // the way it's pointing
    destination?: string
    seen: string // ISO date string
  }
}

export interface OpenWatersResponse {
  features: Vessel[]
}

// Ship types are numbers: 70 to 79 are cargo, and so on.
// Yachts, pleasure boats and unknown types give null, and we leave them out:
// they're often someone's own boat, and where that is isn't for us to show.
function toKind(type: number | undefined): ShipKind | null {
  if (type === undefined) return null
  if (type === 30) return 'fishing'
  if (type >= 40 && type <= 49) return 'passenger' // fast ferries
  if (type >= 60 && type <= 69) return 'passenger'
  if (type >= 70 && type <= 79) return 'cargo'
  if (type >= 80 && type <= 89) return 'tanker'

  // Tows, dredgers, pilot boats, rescue boats and tugs
  const isWorking = [31, 32, 33, 50, 51, 52].includes(type)
  return isWorking ? 'working' : null
}

// Ships send impossible numbers (e.g. 511 degrees) to mean "don't know".
function toDegrees(degrees: number | undefined): number | null {
  const isReal = degrees !== undefined && degrees >= 0 && degrees < 360
  return isReal ? degrees : null
}

function vesselToShip(vessel: Vessel, now: number): Ship | null {
  const [longitude, latitude] = vessel.geometry.coordinates
  const { mmsi, type, sog, cog, heading, destination, seen } = vessel.properties
  const name = vessel.properties.name?.trim()
  const kind = toKind(type)

  if (!name || !kind || now - Date.parse(seen) > ONE_HOUR) return null

  const id = String(mmsi)
  const course = toDegrees(cog)
  return {
    id,
    name,
    kind,
    country: SHIP_COUNTRIES[id.slice(0, 3)] ?? null,
    destination: destination?.trim() || null,
    latitude,
    longitude,
    heading: toDegrees(heading) ?? course,
    course,
    speed: sog !== undefined && sog < 100 ? sog : 0,
    seenAt: seen,
  }
}

// Picks out the working ships.
export function openWatersToShips(
  response: OpenWatersResponse,
  now: number,
): Ship[] {
  return response.features
    .map((vessel) => vesselToShip(vessel, now))
    .filter((ship): ship is Ship => ship !== null)
}
