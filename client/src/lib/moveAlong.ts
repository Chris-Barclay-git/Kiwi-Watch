import type { Place } from './globe'

const METRES_PER_DEGREE = 111_320

// Where you get to from a place by going this far in this direction
// (degrees clockwise from north). Fine for the short distances we use it for.
export function moveAlong(
  { latitude, longitude }: Place,
  degrees: number,
  metres: number,
): Place {
  const direction = (degrees * Math.PI) / 180

  // Lines of longitude get closer together away from the equator.
  const metresPerDegreeEast =
    METRES_PER_DEGREE * Math.cos((latitude * Math.PI) / 180)

  return {
    latitude: latitude + (metres * Math.cos(direction)) / METRES_PER_DEGREE,
    longitude: longitude + (metres * Math.sin(direction)) / metresPerDegreeEast,
  }
}
