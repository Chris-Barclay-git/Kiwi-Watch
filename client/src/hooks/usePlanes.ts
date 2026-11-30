import { fetchPlanes } from '../lib/fetchPlanes'
import type { Plane } from '../types/plane'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type PlanesState = PolledData<Plane[]>

const REFRESH_EVERY_MS = 2 * 60_000 // two minutes. Our server asks OpenSky less often.

function loadPlanes() {
  return fetchPlanes()
}

// The planes around New Zealand. Nothing is loaded while the layer is off.
export function usePlanes(isOn: boolean): PlanesState {
  return usePolledData(isOn ? loadPlanes : null, REFRESH_EVERY_MS)
}
