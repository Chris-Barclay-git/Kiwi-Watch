import { fetchVolcanoes } from '../lib/fetchVolcanoes'
import type { Volcano } from '../types/volcano'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type VolcanoesState = PolledData<Volcano[]>

const REFRESH_EVERY_MS = 5 * 60_000 // five minutes, the same as the server's cache

function loadVolcanoes() {
  return fetchVolcanoes()
}

// The volcanoes and their alert levels, kept up to date.
export function useVolcanoes(): VolcanoesState {
  return usePolledData(loadVolcanoes, REFRESH_EVERY_MS)
}
