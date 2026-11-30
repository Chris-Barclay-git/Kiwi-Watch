import type { PortTides } from '../types/tide'
import { projectToMap } from './projection'
import type { Point } from './projection'
import { tideNow } from './tideNow'
import type { TideNow } from './tideNow'

export interface PlacedPort {
  port: PortTides
  position: Point
  now: TideNow
}

// Works out where each port goes on the map, and what its tide is doing.
// Ports whose tides have run out are left out.
export function placePorts(ports: PortTides[], now: Date): PlacedPort[] {
  return ports.flatMap((port) => {
    const position = projectToMap(port.latitude, port.longitude)
    const tide = tideNow(port.tides, now)
    return position && tide ? [{ port, position, now: tide }] : []
  })
}
