import { useState } from 'react'
import type { LayerId } from '../data/layers'
import { parseLayerSettings } from '../lib/layerSettings'
import type { LayerSettings } from '../lib/layerSettings'

const STORAGE_KEY = 'kiwi-watch-layers'

// Some browsers block storage (e.g. in private windows), so reading and saving may fail.
// The switches still work then. They just aren't remembered.
function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

function save(settings: LayerSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Nothing to do: the choice just isn't remembered.
  }
}

// Which map layers are on, remembered in this browser.
export function useLayers() {
  const [layers, setLayers] = useState(() => parseLayerSettings(readSaved()))

  function toggleLayer(id: LayerId) {
    const next = { ...layers, [id]: !layers[id] }
    setLayers(next)
    save(next)
  }

  return { layers, toggleLayer }
}
