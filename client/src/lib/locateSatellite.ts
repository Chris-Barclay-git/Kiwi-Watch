import {
  degreesLat,
  degreesLong,
  eciToGeodetic,
  gstime,
  json2satrec,
  propagate,
} from 'satellite.js'
import type { OMMJsonObject, SatRec } from 'satellite.js'
import type { Satellite } from '../types/satellite'
import { headingBetween } from './globe'
import type { Place } from './globe'

const TEN_SECONDS = 10_000

export interface SatelliteLocation extends Place {
  altitudeKm: number
  heading: number // degrees clockwise from north
}

// Getting an orbit ready takes a moment, so we only do it once per satellite.
const orbits = new WeakMap<Satellite, SatRec>()

function getOrbit(satellite: Satellite): SatRec {
  let orbit = orbits.get(satellite)
  if (!orbit) {
    // Our server passes CelesTrak's values through as text, which satellite.js accepts.
    orbit = json2satrec(satellite.orbit as unknown as OMMJsonObject)
    orbits.set(satellite, orbit)
  }
  return orbit
}

// The place on the ground right under the satellite, and how high it is.
// Null when the orbit can't be worked out (e.g. it has fallen back to Earth).
export function placeUnderSatellite(
  satellite: Satellite,
  time: Date,
): (Place & { altitudeKm: number }) | null {
  const result = propagate(getOrbit(satellite), time)
  if (!result) return null

  const spot = eciToGeodetic(result.position, gstime(time))
  return {
    latitude: degreesLat(spot.latitude),
    longitude: degreesLong(spot.longitude),
    altitudeKm: spot.height,
  }
}

// Where the satellite is, and which way it's going.
export function locateSatellite(
  satellite: Satellite,
  time: Date,
): SatelliteLocation | null {
  const here = placeUnderSatellite(satellite, time)
  const soon = placeUnderSatellite(
    satellite,
    new Date(time.getTime() + TEN_SECONDS),
  )
  if (!here || !soon) return null

  return { ...here, heading: headingBetween(here, soon) }
}
