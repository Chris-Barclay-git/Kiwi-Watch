import { fetchInternetSatellites } from '../lib/fetchSatellites'
import { usePolledData } from './usePolledData'
import type { SatellitesState } from './useSatellites'

const REFRESH_EVERY_MS = 2 * 60_000 // two minutes, the same as the server's cache

function loadInternetSatellites() {
  return fetchInternetSatellites()
}

// Satellites like Starlink. There are a lot, so they're kept separate.
// Nothing is loaded while the layer is off.
export function useInternetSatellites(isOn: boolean): SatellitesState {
  return usePolledData(isOn ? loadInternetSatellites : null, REFRESH_EVERY_MS)
}
