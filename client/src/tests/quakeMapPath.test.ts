import { describe, expect, it } from 'vitest'
import { QUAKE_PARAM, quakeMapPath } from '../lib/quakeMapPath'

describe('quakeMapPath', () => {
  it('points to the map page', () => {
    // Arrange
    const id = 'abc'

    // Act
    const path = quakeMapPath(id)

    // Assert
    expect(path).toBe('/?quake=abc')
  })

  it('keeps ids with odd characters in one piece', () => {
    // Arrange
    const id = '2026p&x=1 #2'

    // Act
    const path = quakeMapPath(id)

    // Assert
    const params = new URL(path, 'http://localhost').searchParams
    expect(params.get(QUAKE_PARAM)).toBe(id)
  })
})
