// The kinds of information that can be switched on and off on the map.
export type LayerId = 'weather' | 'volcanoes'

export interface Layer {
  id: LayerId
  label: string
  startsOn: boolean
}

// Safety information starts on.
export const LAYERS: Layer[] = [
  { id: 'weather', label: 'Weather', startsOn: true },
  { id: 'volcanoes', label: 'Volcanoes', startsOn: true },
]
