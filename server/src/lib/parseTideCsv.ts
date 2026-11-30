import type { Tide } from '../types/tide'
import { nzTimeToDate } from './nzTimeToDate'

// Each row is: day, weekday, month, year, then up to four pairs of time and height.
const FIRST_PAIR = 4
const PAIRS_PER_ROW = 4

type TimeAndHeight = Pick<Tide, 'time' | 'height'>

function rowToTides(line: string): TimeAndHeight[] {
  const cells = line.split(',').map((cell) => cell.trim())
  const [day, , month, year] = cells.map(Number)

  // The top few lines describe the file instead of holding tides.
  const isTideRow = cells.length > FIRST_PAIR && day >= 1 && month >= 1 && year > 2000
  if (!isTideRow) return []

  const tides: TimeAndHeight[] = []
  for (let pair = 0; pair < PAIRS_PER_ROW; pair++) {
    const time = cells[FIRST_PAIR + pair * 2]
    const height = cells[FIRST_PAIR + pair * 2 + 1]
    if (!time || !height) continue // days can have only three tides

    const [hour, minute] = time.split(':').map(Number)
    tides.push({
      time: nzTimeToDate(year, month, day, hour, minute).toISOString(),
      height: Number(height),
    })
  }
  return tides
}

// Reads one or more of LINZ's yearly tide files, in order.
// The files don't say which tides are high, so we compare each with its neighbour.
export function parseTideCsv(...files: string[]): Tide[] {
  const tides = files.flatMap((file) => file.split(/\r?\n/).flatMap(rowToTides))

  return tides.map((tide, index) => {
    const next = tides[index + 1]
    const previous = tides[index - 1]
    const isHigh = next
      ? tide.height > next.height
      : tide.height > (previous?.height ?? 0)
    return { ...tide, kind: isHigh ? 'high' : 'low' }
  })
}
