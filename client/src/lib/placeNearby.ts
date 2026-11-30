import type { Satellite } from '../types/satellite'
import { edgeOfMap } from './edgeOfMap'
import { distanceKm, elevation, headingBetween } from './globe'
import type { Place } from './globe'
import { locateSatellite, placeUnderSatellite } from './locateSatellite'
import type { SatelliteLocation } from './locateSatellite'
import { isInsideMap } from './projection'
import type { Point } from './projection'

// Where our "which way is it?" arrows start from.
export const MIDDLE_OF_MAP: Place = { latitude: -41, longitude: 172.5 }

// Lower in the sky than this, hills would hide it. Keep in step with the server.
const MIN_ELEVATION = 10
const MAX_ALTITUDE_KM = 2000

// The edge is split into this many parts, each with room for one marker.
const SECTOR_COUNT = 12
const SECTOR_DEGREES = 360 / SECTOR_COUNT

export interface NearbySatellite {
  satellite: Satellite
  location: SatelliteLocation
  position: Point // a spot on the edge of the map
  direction: number // degrees clockwise from north
}

// The satellites up in New Zealand's sky but not over the map.
// There can be dozens, so each part of the edge shows only the nearest one.
export function placeNearby(
  satellites: Satellite[],
  now: Date,
): NearbySatellite[] {
  const nearest = new Map<number, { satellite: Satellite; distance: number }>()

  for (const satellite of satellites) {
    const place = placeUnderSatellite(satellite, now)
    if (!place || isInsideMap(place.latitude, place.longitude)) continue

    const isInSky =
      place.altitudeKm < MAX_ALTITUDE_KM &&
      elevation(MIDDLE_OF_MAP, place, place.altitudeKm) >= MIN_ELEVATION
    if (!isInSky) continue

    const direction = headingBetween(MIDDLE_OF_MAP, place)
    const sector = Math.floor(direction / SECTOR_DEGREES)
    const distance = distanceKm(MIDDLE_OF_MAP, place)
    const current = nearest.get(sector)
    if (!current || distance < current.distance) {
      nearest.set(sector, { satellite, distance })
    }
  }

  return [...nearest.values()].flatMap(({ satellite }) => {
    const location = locateSatellite(satellite, now)
    if (!location) return []

    const direction = headingBetween(MIDDLE_OF_MAP, location)
    return [
      { satellite, location, direction, position: edgeOfMap(direction) },
    ]
  })
}
