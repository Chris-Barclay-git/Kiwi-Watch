import { fetchSatellites } from '../lib/fetchSatellites'
import type { Satellite } from '../types/satellite'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type SatellitesState = PolledData<Satellite[]>

const REFRESH_EVERY_MS = 2 * 60_000 // two minutes, the same as the server's cache

function loadSatellites() {
  return fetchSatellites()
}

// The satellites in New Zealand's sky. Nothing is loaded while both space layers are off.
export function useSatellites(isOn: boolean): SatellitesState {
  return usePolledData(isOn ? loadSatellites : null, REFRESH_EVERY_MS)
}
