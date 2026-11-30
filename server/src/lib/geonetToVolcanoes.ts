import type { GeoNetVolcanoResponse } from '../types/geonet'
import type { Volcano } from '../types/volcano'

// Turns GeoNet's volcano response into our own Volcano shape, highest alert level first.
export function geonetToVolcanoes(response: GeoNetVolcanoResponse): Volcano[] {
  return response.features
    .map(({ geometry, properties }) => {
      // GeoNet gives [longitude, latitude]. We name them so they can't be mixed up.
      const [longitude, latitude] = geometry.coordinates
      return {
        id: properties.volcanoID,
        name: properties.volcanoTitle,
        level: properties.level,
        activity: properties.activity,
        hazards: properties.hazards,
        latitude,
        longitude,
      }
    })
    .sort((a, b) => b.level - a.level)
}
