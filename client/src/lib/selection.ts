import type { LayerId } from '../data/layers'
import type { Point } from './projection'

// What is selected on the map: a quake, a volcano, a port, a plane, a ship,
// something in orbit, a spot that was clicked, or a warning picked on the Warnings tab.
// null means nothing. It's one value, so only one card can be open at a time.
export type Selection =
  | { kind: 'quake'; id: string }
  | { kind: 'volcano'; id: string }
  | { kind: 'port'; id: string }
  | { kind: 'plane'; id: string }
  | { kind: 'ship'; id: string }
  | { kind: 'satellite'; id: string }
  | { kind: 'spot'; point: Point }
  | { kind: 'warning'; id: string }
  | null

// Which switch each kind of card belongs to.
// Things in orbit are left out: three switches share them, and their cards
// already close when their marker goes.
const LAYER_OF: Record<string, LayerId> = {
  quake: 'quakes',
  volcano: 'volcanoes',
  port: 'tides',
  plane: 'planes',
  ship: 'ships',
  spot: 'weather',
  warning: 'weather',
}

// True when switching this layer off should close the open card.
export function belongsToLayer(selected: Selection, layer: LayerId): boolean {
  return selected !== null && LAYER_OF[selected.kind] === layer
}
