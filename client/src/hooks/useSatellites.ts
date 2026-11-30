import { fetchSatellites } from '../lib/fetchSatellites'
import type { Satellite } from '../types/satellite'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type SatellitesState = PolledData<Satellite[]>

const REFRESH_EVERY_MS = 60 * 60_000 // one hour. Where they are is worked out here in the browser.

function loadSatellites() {
  return fetchSatellites()
}

// The satellites and their orbits. Nothing is loaded while both space layers are off.
export function useSatellites(isOn: boolean): SatellitesState {
  return usePolledData(isOn ? loadSatellites : null, REFRESH_EVERY_MS)
}
