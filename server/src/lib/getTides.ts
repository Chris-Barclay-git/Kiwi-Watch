import type { Port, Tide, TidesResult } from '../types/tide'

const HOUR_MS = 60 * 60_000

// What we send: the tide before now (to tell rising from falling), and the next two days.
const HOURS_BACK = 13
const HOURS_AHEAD = 48

export interface PortSource {
  port: Port
  getPortTides: () => Promise<Tide[]>
}

// Puts together the tides around now for every port.
// If some ports fail, we still give back the others, and say how many are missing.
export async function getTides(
  sources: PortSource[],
  now: number,
): Promise<TidesResult> {
  const results = await Promise.allSettled(
    sources.map(async ({ port, getPortTides }) => {
      const tides = (await getPortTides()).filter((tide) => {
        const time = Date.parse(tide.time)
        return (
          time >= now - HOURS_BACK * HOUR_MS && time <= now + HOURS_AHEAD * HOUR_MS
        )
      })
      return { ...port, tides }
    }),
  )

  const failures = results.filter((result) => result.status === 'rejected')
  for (const failure of failures) {
    console.error('Could not get tides for a port', failure.reason)
  }

  // When every port failed, we have nothing to show, so it's an error.
  if (failures.length > 0 && failures.length === results.length) {
    throw failures[0].reason
  }

  return {
    ports: results.flatMap((result) =>
      result.status === 'fulfilled' ? [result.value] : [],
    ),
    failedCount: failures.length,
  }
}
