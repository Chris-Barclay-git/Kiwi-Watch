import { useMemo } from 'react'
import type { LayerSettings } from '../lib/layerSettings'
import { edgeOfMap } from '../lib/edgeOfMap'
import { headingBetween } from '../lib/globe'
import { locateSatellite } from '../lib/locateSatellite'
import { nextTimeOverMap, placeSatellites } from '../lib/placeSatellites'
import { projectToMap } from '../lib/projection'
import type { Satellite } from '../types/satellite'
import { useSatellites } from './useSatellites'

const ISS_ID = '25544'
const FIVE_MINUTES = 5 * 60_000
const HOURS_AHEAD = 24

// Where our "which way is it?" arrow starts from.
const MIDDLE_OF_MAP = { latitude: -41, longitude: 172.5 }

// When the satellite is next over the map, if it is in the next day.
// Looking that far ahead takes a moment, so we only do it every five minutes.
function useNextTimeOverMap(
  satellite: Satellite | undefined,
  now: Date,
): Date | null {
  const searchFrom = Math.floor(now.getTime() / FIVE_MINUTES) * FIVE_MINUTES

  return useMemo(
    () =>
      satellite
        ? nextTimeOverMap(satellite, new Date(searchFrom), HOURS_AHEAD)
        : null,
    [satellite, searchFrom],
  )
}

// Everything the map shows from orbit: the bright satellites, and the space station.
export function useSpace(layers: LayerSettings, now: Date) {
  const state = useSatellites(layers.satellites || layers.spaceStation)
  const all = state.status === 'ready' ? state.data : null

  // The space station has its own switch, so it isn't one of the others.
  const overMap =
    layers.satellites && all
      ? placeSatellites(
          all.filter(({ id }) => id !== ISS_ID),
          now,
        )
      : []

  const station = all?.find(({ id }) => id === ISS_ID)
  const stationLocation =
    layers.spaceStation && station ? locateSatellite(station, now) : null

  const nextStationTime = useNextTimeOverMap(station, now)

  function placeStation() {
    if (!station || !stationLocation) return null

    const position = projectToMap(
      stationLocation.latitude,
      stationLocation.longitude,
    )
    const direction = headingBetween(MIDDLE_OF_MAP, stationLocation)
    return {
      satellite: station,
      location: stationLocation,
      isOverMap: position !== null,
      position: position ?? edgeOfMap(direction),
      direction,
    }
  }

  return { state, overMap, station: placeStation(), nextStationTime }
}
