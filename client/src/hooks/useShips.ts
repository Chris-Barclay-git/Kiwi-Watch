import { fetchShips } from '../lib/fetchShips'
import type { Ship } from '../types/ship'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type ShipsState = PolledData<Ship[]>

const REFRESH_EVERY_MS = 5 * 60_000 // five minutes. Our server asks OpenSeaFeed less often.

function loadShips() {
  return fetchShips()
}

// The ships around New Zealand. Nothing is loaded while the layer is off.
export function useShips(isOn: boolean): ShipsState {
  return usePolledData(isOn ? loadShips : null, REFRESH_EVERY_MS)
}
