import { describe, expect, it } from 'vitest'
import { placeVolcanoes } from '../lib/placeVolcanoes'
import { projectToMap } from '../lib/projection'
import type { Volcano } from '../types/volcano'

// Makes a volcano with only the parts that matter to these tests filled in.
function buildVolcano(
  id: string,
  level: number,
  latitude: number,
  longitude: number,
): Volcano {
  return {
    id,
    name: id,
    level,
    activity: '',
    hazards: '',
    latitude,
    longitude,
  }
}

describe('placeVolcanoes', () => {
  it('leaves out volcanoes with no alert in place', () => {
    // Arrange
    const volcanoes = [
      buildVolcano('ruapehu', 1, -39.281, 175.563),
      buildVolcano('taupo', 0, -38.784, 175.896),
    ]

    // Act
    const { onMap } = placeVolcanoes(volcanoes)

    // Assert
    expect(onMap.map(({ volcano }) => volcano.id)).toEqual(['ruapehu'])
  })

  it('puts each volcano exactly where it is, even with close neighbours', () => {
    // Arrange
    const tongariro = buildVolcano('tongariro', 1, -39.133, 175.642)
    const ngauruhoe = buildVolcano('ngauruhoe', 1, -39.156, 175.632)

    // Act
    const { onMap } = placeVolcanoes([tongariro, ngauruhoe])

    // Assert
    expect(onMap[0].position).toEqual(projectToMap(-39.133, 175.642))
    expect(onMap[1].position).toEqual(projectToMap(-39.156, 175.632))
  })

  it('separates alerts off the edge of the map', () => {
    // Arrange
    const volcanoes = [buildVolcano('kermadecislands', 1, -29.254, -177.914)]

    // Act
    const { onMap, offMap } = placeVolcanoes(volcanoes)

    // Assert
    expect(onMap).toEqual([])
    expect(offMap.map((volcano) => volcano.id)).toEqual(['kermadecislands'])
  })
})
