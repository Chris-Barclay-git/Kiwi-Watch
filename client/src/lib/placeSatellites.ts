import type { Satellite } from '../types/satellite'
import { locateSatellite, placeUnderSatellite } from './locateSatellite'
import type { SatelliteLocation } from './locateSatellite'
import { isInsideMap, projectToMap } from './projection'
import type { Point } from './projection'

export interface PlacedSatellite {
  satellite: Satellite
  location: SatelliteLocation
  position: Point
}

// The satellites that are over our map right now.
export function placeSatellites(
  satellites: Satellite[],
  now: Date,
): PlacedSatellite[] {
  return satellites.flatMap((satellite) => {
    // Most aren't over the map, so check that before working out anything else.
    const place = placeUnderSatellite(satellite, now)
    const position = place && projectToMap(place.latitude, place.longitude)
    if (!position) return []

    const location = locateSatellite(satellite, now)
    return location ? [{ satellite, location, position }] : []
  })
}

// When the satellite is next over our map, looking ahead for this many hours.
// Null when it doesn't come over in that time.
export function nextTimeOverMap(
  satellite: Satellite,
  from: Date,
  hoursAhead: number,
): Date | null {
  // Crossing the map takes a couple of minutes, so checking twice a minute won't miss much.
  const stepMs = 30_000
  const end = from.getTime() + hoursAhead * 60 * 60_000

  for (let time = from.getTime(); time <= end; time += stepMs) {
    const place = placeUnderSatellite(satellite, new Date(time))
    if (place && isInsideMap(place.latitude, place.longitude)) {
      return new Date(time)
    }
  }
  return null
}
