import { fetchShips } from '../lib/fetchShips'
import type { Ship } from '../types/ship'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type ShipsState = PolledData<Ship[]>

const REFRESH_EVERY_MS = 60_000 // one minute, the same as the server's cache

function loadShips() {
  return fetchShips()
}

// The ships around New Zealand. Nothing is loaded while the layer is off.
export function useShips(isOn: boolean): ShipsState {
  return usePolledData(isOn ? loadShips : null, REFRESH_EVERY_MS)
}
