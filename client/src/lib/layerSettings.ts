import { LAYERS } from '../data/layers'
import type { LayerId } from '../data/layers'

// Which layers are showing.
export type LayerSettings = Record<LayerId, boolean>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

// Reads the saved settings. Anything missing or unreadable goes back to how it starts.
export function parseLayerSettings(savedText: string | null): LayerSettings {
  let saved: unknown = null
  try {
    saved = JSON.parse(savedText ?? 'null')
  } catch {
    // Not readable, so we treat it as nothing saved.
  }

  const entries = LAYERS.map(({ id, startsOn }) => {
    const savedValue = isRecord(saved) ? saved[id] : undefined
    return [id, typeof savedValue === 'boolean' ? savedValue : startsOn]
  })
  return Object.fromEntries(entries) as LayerSettings
}
