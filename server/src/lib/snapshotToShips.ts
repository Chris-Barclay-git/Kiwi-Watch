import { SHIP_COUNTRIES } from '../data/shipCountries'
import type { Ship, ShipKind } from '../types/ship'

// The same box as the client's map (NZ_BOUNDS in client/src/lib/projection.ts).
const BOUNDS = { north: -33.5, south: -48.5, west: 165.5, east: 179.5 }

const ONE_HOUR = 60 * 60_000

// The parts of OpenSeaFeed's response that we read. Much of it can be missing.
interface Vessel {
  mmsi: number
  lat?: number
  lon?: number
  sog?: number // speed in knots
  cog?: number // the way it's moving
  hdg?: number // the way it's pointing
  name?: string
  type?: number
  dest?: string
  ts: number // when, in milliseconds
}

export interface Snapshot {
  vessels: Vessel[]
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
function toHeading(vessel: Vessel): number | null {
  const isReal = (degrees: number | undefined) =>
    degrees !== undefined && degrees >= 0 && degrees < 360

  if (isReal(vessel.hdg)) return vessel.hdg!
  return isReal(vessel.cog) ? vessel.cog! : null
}

function isOnMap(latitude: number, longitude: number): boolean {
  return (
    latitude <= BOUNDS.north &&
    latitude >= BOUNDS.south &&
    longitude >= BOUNDS.west &&
    longitude <= BOUNDS.east
  )
}

function vesselToShip(vessel: Vessel, now: number): Ship | null {
  const { mmsi, lat, lon, ts } = vessel
  const name = vessel.name?.trim()
  const kind = toKind(vessel.type)

  if (lat === undefined || lon === undefined || !isOnMap(lat, lon)) return null
  if (!name || !kind || now - ts > ONE_HOUR) return null

  const id = String(mmsi)
  return {
    id,
    name,
    kind,
    country: SHIP_COUNTRIES[id.slice(0, 3)] ?? null,
    destination: vessel.dest?.trim() || null,
    latitude: lat,
    longitude: lon,
    heading: toHeading(vessel),
    speed: vessel.sog !== undefined && vessel.sog < 100 ? vessel.sog : 0,
    seenAt: new Date(ts).toISOString(),
  }
}

// Picks the working ships around New Zealand out of OpenSeaFeed's whole-world list.
export function snapshotToShips(snapshot: Snapshot, now: number): Ship[] {
  return snapshot.vessels
    .map((vessel) => vesselToShip(vessel, now))
    .filter((ship): ship is Ship => ship !== null)
}
