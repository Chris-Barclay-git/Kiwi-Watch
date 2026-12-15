import { describe, expect, it } from 'vitest'
import { parseLayerSettings } from '../lib/layerSettings'

describe('parseLayerSettings', () => {
  it.each([null, 'not json', '[]', '"text"', '{"weather":"yes"}'])(
    'starts with only the safety layers on when the saved text is %s',
    (savedText) => {
      // Act
      const result = parseLayerSettings(savedText)

      // Assert
      expect(result).toEqual({
        weather: true,
        volcanoes: true,
        quakes: false,
        tides: false,
        planes: false,
        ships: false,
        spaceStation: false,
        satellites: false,
        internetSatellites: false,
      })
    },
  )

  it('uses what was saved, and the start value for anything missing', () => {
    // Arrange
    const savedText = '{"weather":false}'

    // Act
    const result = parseLayerSettings(savedText)

    // Assert
    expect(result).toMatchObject({ weather: false, volcanoes: true })
  })

  it('ignores layers that no longer exist', () => {
    // Arrange
    const savedText = '{"dragons":true}'

    // Act
    const result = parseLayerSettings(savedText)

    // Assert
    expect(result).not.toHaveProperty('dragons')
  })
})
