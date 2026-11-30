// Sums on the round Earth, rather than on our flat map.

export interface Place {
  latitude: number
  longitude: number
}

const EARTH_RADIUS_KM = 6371

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

// The shortest distance between two places, in kilometres.
export function distanceKm(a: Place, b: Place): number {
  const latA = toRadians(a.latitude)
  const latB = toRadians(b.latitude)
  const halfLat = (latB - latA) / 2
  const halfLng = toRadians(b.longitude - a.longitude) / 2

  const h =
    Math.sin(halfLat) ** 2 +
    Math.cos(latA) * Math.cos(latB) * Math.sin(halfLng) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

// Which way you'd set off to get from one place to another by the shortest way,
// in degrees clockwise from north (0 to 360).
export function headingBetween(from: Place, to: Place): number {
  const latFrom = toRadians(from.latitude)
  const latTo = toRadians(to.latitude)
  const lng = toRadians(to.longitude - from.longitude)

  const east = Math.sin(lng) * Math.cos(latTo)
  const north =
    Math.cos(latFrom) * Math.sin(latTo) -
    Math.sin(latFrom) * Math.cos(latTo) * Math.cos(lng)

  const degrees = (Math.atan2(east, north) * 180) / Math.PI
  return (degrees + 360) % 360
}

// How far above the horizon something is, seen from a place on the ground, in degrees.
// 90 is straight up, and below 0 it's hidden by the Earth.
// `under` is the spot on the ground right beneath it.
export function elevation(
  from: Place,
  under: Place,
  altitudeKm: number,
): number {
  // The angle between the two places, measured at the Earth's centre.
  const angle = distanceKm(from, under) / EARTH_RADIUS_KM
  const ratio = EARTH_RADIUS_KM / (EARTH_RADIUS_KM + altitudeKm)
  return (Math.atan2(Math.cos(angle) - ratio, Math.sin(angle)) * 180) / Math.PI
}
