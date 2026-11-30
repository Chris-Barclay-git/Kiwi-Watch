import { describe, expect, it } from 'vitest'
import { formatClockTime } from '../lib/formatClockTime'

describe('formatClockTime', () => {
  it('shows a morning time with am', () => {
    // Arrange
    const time = new Date(2026, 10, 30, 11, 50)

    // Act
    const result = formatClockTime(time)

    // Assert
    expect(result).toMatch(/^11:50\sam$/)
  })

  it('shows an afternoon time with pm, and keeps the leading zero in the minutes', () => {
    // Arrange
    const time = new Date(2026, 10, 30, 15, 5)

    // Act
    const result = formatClockTime(time)

    // Assert
    expect(result).toMatch(/^3:05\spm$/)
  })
})
