import { fetchTides } from '../lib/fetchTides'
import type { TidesResult } from '../types/tide'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type TidesState = PolledData<TidesResult>

const REFRESH_EVERY_MS = 60 * 60_000 // one hour. Each answer covers the next two days.

function loadTides() {
  return fetchTides()
}

// The tides at each port. Nothing is loaded while the layer is off.
export function useTides(isOn: boolean): TidesState {
  return usePolledData(isOn ? loadTides : null, REFRESH_EVERY_MS)
}
