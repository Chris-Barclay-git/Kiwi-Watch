import { describe, expect, it } from 'vitest'
import { formatDayAndTime } from '../lib/formatDayAndTime'

describe('formatDayAndTime', () => {
  it('shows the weekday and the time', () => {
    // Arrange
    const time = new Date(2026, 10, 30, 17, 0).toISOString() // a Monday

    // Act
    const result = formatDayAndTime(time)

    // Assert
    expect(result).toMatch(/^Mon,?\s5:00\spm$/)
  })

  it('gives back text it cannot read as a time', () => {
    // Arrange
    const time = 'until further notice'

    // Act
    const result = formatDayAndTime(time)

    // Assert
    expect(result).toBe('until further notice')
  })
})
