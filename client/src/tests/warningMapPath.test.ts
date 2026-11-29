import { describe, expect, it } from 'vitest'
import { WARNING_PARAM, warningMapPath } from '../lib/warningMapPath'

describe('warningMapPath', () => {
  it('points to the map page', () => {
    // Arrange
    const id = 'abc'

    // Act
    const path = warningMapPath(id)

    // Assert
    expect(path).toBe('/?warning=abc')
  })

  it('keeps ids with odd characters in one piece', () => {
    // Arrange
    const id = '2.49.0.1.554.0&x=1 #2'

    // Act
    const path = warningMapPath(id)

    // Assert
    const params = new URL(path, 'http://localhost').searchParams
    expect(params.get(WARNING_PARAM)).toBe(id)
  })
})
