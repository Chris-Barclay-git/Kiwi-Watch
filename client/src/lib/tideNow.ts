import type { Tide } from '../types/tide'

export interface TideNow {
  direction: 'rising' | 'falling' // which way the water is going
  nextTides: Tide[] // the next few, soonest first
}

const NEXT_COUNT = 4

// What the tide is doing at this moment. Null when we don't have the tides to say.
export function tideNow(tides: Tide[], now: Date): TideNow | null {
  const nextTides = tides
    .filter((tide) => new Date(tide.time) > now)
    .slice(0, NEXT_COUNT)

  if (nextTides.length === 0) return null

  // On the way to a high tide, the water is rising.
  const direction = nextTides[0].kind === 'high' ? 'rising' : 'falling'
  return { direction, nextTides }
}
