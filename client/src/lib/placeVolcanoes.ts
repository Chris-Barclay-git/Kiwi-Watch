import type { Volcano } from '../types/volcano'
import { projectToMap } from './projection'
import type { Point } from './projection'

export interface PlacedVolcano {
  volcano: Volcano
  position: Point
}

// Only volcanoes with an alert in place (level 1 or more) are shown.
export function hasAlert(volcano: Volcano): boolean {
  return volcano.level > 0
}

// Finds the volcanoes with an alert, and works out where each one goes on the map.
// Some are off its edge (like the Kermadec Islands).
export function placeVolcanoes(volcanoes: Volcano[]): {
  onMap: PlacedVolcano[]
  offMap: Volcano[]
} {
  const onMap: PlacedVolcano[] = []
  const offMap: Volcano[] = []

  for (const volcano of volcanoes.filter(hasAlert)) {
    const position = projectToMap(volcano.latitude, volcano.longitude)
    if (position) onMap.push({ volcano, position })
    else offMap.push(volcano)
  }

  return { onMap, offMap }
}
