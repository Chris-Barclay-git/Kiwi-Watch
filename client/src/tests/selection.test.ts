import { describe, expect, it } from 'vitest'
import type { LayerId } from '../data/layers'
import { belongsToLayer } from '../lib/selection'
import type { Selection } from '../lib/selection'

describe('belongsToLayer', () => {
  it.each<{ selected: Selection; layer: LayerId; expected: boolean }>([
    // Arrange
    { selected: { kind: 'quake', id: 'q' }, layer: 'quakes', expected: true },
    { selected: { kind: 'quake', id: 'q' }, layer: 'weather', expected: false },
    {
      selected: { kind: 'volcano', id: 'v' },
      layer: 'volcanoes',
      expected: true,
    },
    { selected: { kind: 'port', id: 'p' }, layer: 'tides', expected: true },
    { selected: { kind: 'plane', id: 'p' }, layer: 'planes', expected: true },
    { selected: { kind: 'ship', id: 's' }, layer: 'ships', expected: true },
    {
      selected: { kind: 'spot', point: { x: 1, y: 2 } },
      layer: 'weather',
      expected: true,
    },
    {
      selected: { kind: 'warning', id: 'w' },
      layer: 'weather',
      expected: true,
    },
    {
      selected: { kind: 'satellite', id: 's' },
      layer: 'satellites',
      expected: false,
    },
    { selected: null, layer: 'quakes', expected: false },
  ])(
    'is $expected for a $selected.kind card and $layer',
    ({ selected, layer, expected }) => {
      // Act
      const result = belongsToLayer(selected, layer)

      // Assert
      expect(result).toBe(expected)
    },
  )
})
