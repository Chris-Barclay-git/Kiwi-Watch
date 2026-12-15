import { AIRCRAFT_COUNTRY_BLOCKS } from '../data/aircraftCountries'
import type { Plane } from '../types/plane'

const METRES_PER_SECOND_PER_KNOT = 0.5144
const METRES_PER_FOOT = 0.3048

// The parts of adsb.fi's answer that we read. Much of it can be missing.
interface Aircraft {
  hex: string // the plane's radio address, e.g. "c81d0e"
  flight?: string // callsign, padded with spaces
  lat?: number
  lon?: number
  alt_baro?: number | 'ground' // feet
  gs?: number // speed over the ground, in knots
  track?: number // the way it's moving, degrees clockwise from north
  seen_pos?: number // seconds since its position was heard
}

export interface AdsbFiResponse {
  now: number // seconds since 1970, when adsb.fi made this answer
  aircraft?: Aircraft[]
}

// Where a plane is registered, from its radio address. Null when we don't know.
export function countryFromAddress(hex: string): string | null {
  const address = parseInt(hex, 16)
  const block = AIRCRAFT_COUNTRY_BLOCKS.find(
    ([first, last]) => address >= first && address <= last,
  )
  return block?.[2] ?? null
}

function aircraftToPlane(aircraft: Aircraft, now: number): Plane | null {
  const { hex, lat, lon, alt_baro, gs, track, seen_pos } = aircraft

  // Without a position there's nothing to draw, and parked planes aren't interesting.
  if (lat === undefined || lon === undefined || alt_baro === 'ground') {
    return null
  }

  return {
    id: hex,
    callsign: aircraft.flight?.trim() || null,
    country: countryFromAddress(hex),
    latitude: lat,
    longitude: lon,
    heading: track ?? null,
    speed: gs === undefined ? null : gs * METRES_PER_SECOND_PER_KNOT,
    altitude: alt_baro === undefined ? null : alt_baro * METRES_PER_FOOT,
    // When its position was heard: the answer's time, less how long ago that was.
    seenAt: new Date((now - (seen_pos ?? 0)) * 1000).toISOString(),
  }
}

// Turns adsb.fi's answer into the planes in the air.
export function adsbFiToPlanes(response: AdsbFiResponse): Plane[] {
  return (response.aircraft ?? [])
    .map((aircraft) => aircraftToPlane(aircraft, response.now))
    .filter((plane): plane is Plane => plane !== null)
}
