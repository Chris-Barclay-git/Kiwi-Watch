// The kinds of information that can be switched on and off on the map.
export type LayerId =
  | 'weather'
  | 'volcanoes'
  | 'quakes'
  | 'tides'
  | 'planes'
  | 'ships'
  | 'spaceStation'
  | 'satellites'
  | 'internetSatellites'

export interface Layer {
  id: LayerId
  label: string
  startsOn: boolean
}

// Safety information starts on. The fun extras start off.
export const LAYERS: Layer[] = [
  { id: 'weather', label: 'Weather', startsOn: true },
  { id: 'volcanoes', label: 'Volcanoes', startsOn: true },
  { id: 'quakes', label: 'Earthquakes', startsOn: false },
  { id: 'tides', label: 'Tides', startsOn: false },
  { id: 'planes', label: 'Planes', startsOn: false },
  { id: 'ships', label: 'Ships', startsOn: false },
  { id: 'spaceStation', label: 'Space station', startsOn: false },
  { id: 'satellites', label: 'Satellites', startsOn: false },
  { id: 'internetSatellites', label: 'Internet satellites', startsOn: false },
]
