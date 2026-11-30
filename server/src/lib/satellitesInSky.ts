import { setImmediate } from 'node:timers/promises'
import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
} from 'satellite.js'
import type { OMMJsonObject, SatRec } from 'satellite.js'
import { ISS_ID } from '../data/satelliteGroups'
import type { Satellite } from '../types/satellite'

const MINUTE = 60_000
const EARTH_RADIUS_KM = 6371

// The same box as the client's map (NZ_BOUNDS in client/src/lib/projection.ts).
const BOUNDS = { north: -33.5, south: -48.5, west: 165.5, east: 179.5 }
const MIDDLE = { latitude: -41, longitude: 172.5 }

// Low enough in the sky to be hidden by hills. Keep in step with the client.
const MIN_ELEVATION = 10

// Higher ones hang around for hours, and there are hundreds, so we leave them out.
const MAX_ALTITUDE_KM = 2000

// Each answer is used for a few minutes, so we look at the sky from now until then.
const LOOK_AHEAD_MINUTES = [0, 2, 4, 6]

// We pause after this many, so the server can answer other people too.
const BATCH_SIZE = 1000

// A satellite with its orbit ready for sums.
export interface PreparedSatellite {
  satellite: Satellite
  satrec: SatRec
}

export function prepareSatellites(satellites: Satellite[]): PreparedSatellite[] {
  return satellites.map((satellite) => ({
    satellite,
    // CelesTrak's values are text, which satellite.js accepts.
    satrec: json2satrec(satellite.orbit as unknown as OMMJsonObject),
  }))
}

// How far above the horizon something is, seen from the middle of New Zealand, in degrees.
function elevation(
  latitude: number,
  longitude: number,
  altitudeKm: number,
): number {
  const toRadians = (degrees: number) => (degrees * Math.PI) / 180
  const latA = toRadians(MIDDLE.latitude)
  const latB = toRadians(latitude)
  const lng = toRadians(longitude - MIDDLE.longitude)

  // The angle between us and the spot right under it, measured at the Earth's centre.
  const cosAngle =
    Math.sin(latA) * Math.sin(latB) +
    Math.cos(latA) * Math.cos(latB) * Math.cos(lng)
  const angle = Math.acos(Math.min(1, Math.max(-1, cosAngle)))

  const ratio = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitudeKm)
  return (Math.atan2(Math.cos(angle) - ratio, Math.sin(angle)) * 180) / Math.PI
}

function isInSky(satrec: SatRec, moment: number): boolean {
  const time = new Date(moment)
  const result = propagate(satrec, time)
  if (!result) return false

  const spot = eciToGeodetic(result.position, gstime(time))
  const latitude = degreesLat(spot.latitude)
  const longitude = degreesLong(spot.longitude)

  const isOverMap =
    latitude <= BOUNDS.north &&
    latitude >= BOUNDS.south &&
    longitude >= BOUNDS.west &&
    longitude <= BOUNDS.east
  const isNearby =
    spot.height < MAX_ALTITUDE_KM &&
    elevation(latitude, longitude, spot.height) >= MIN_ELEVATION

  return isOverMap || isNearby
}

// The satellites in New Zealand's sky, or soon to be. The space station is always
// included, because the map points to it wherever it is.
export async function satellitesInSky(
  prepared: PreparedSatellite[],
  now: number,
): Promise<Satellite[]> {
  const found: Satellite[] = []

  for (let i = 0; i < prepared.length; i++) {
    if (i % BATCH_SIZE === 0) await setImmediate()

    const { satellite, satrec } = prepared[i]
    const isWanted =
      satellite.id === ISS_ID ||
      LOOK_AHEAD_MINUTES.some((minutes) =>
        isInSky(satrec, now + minutes * MINUTE),
      )
    if (isWanted) found.push(satellite)
  }

  return found
}
