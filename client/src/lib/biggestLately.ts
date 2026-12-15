import type { Quake } from '../types/quake'
import { QUAKE_LIST_OPTIONS, selectQuakesToShow } from './selectQuakesToShow'

// The "Biggest lately" quakes: the newest few M4.5+ quakes from the last week.
// The same ones head the list on the Quakes tab, so the two always agree.
export function biggestLately(quakes: Quake[], now: Date): Quake[] {
  const newestFirst = [...quakes].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime(),
  )
  return selectQuakesToShow(newestFirst, QUAKE_LIST_OPTIONS, now).notable
}
