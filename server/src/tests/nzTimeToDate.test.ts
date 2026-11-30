import { describe, expect, it } from 'vitest'
import { nzTimeToDate } from '../lib/nzTimeToDate'

describe('nzTimeToDate', () => {
  it.each([
    // Arrange
    { name: 'summer', clock: [2026, 11, 30, 12, 37], utc: '2026-11-29T23:37' },
    { name: 'winter', clock: [2026, 7, 1, 12, 0], utc: '2026-07-01T00:00' },
    {
      name: 'just before the clocks go forward',
      clock: [2026, 9, 27, 1, 59],
      utc: '2026-09-26T13:59',
    },
    {
      name: 'just after the clocks go forward',
      clock: [2026, 9, 27, 3, 0],
      utc: '2026-09-26T14:00',
    },
    {
      name: 'after the clocks go back',
      clock: [2026, 4, 5, 3, 0],
      utc: '2026-04-04T15:00',
    },
    { name: 'midnight', clock: [2027, 1, 1, 0, 0], utc: '2026-12-31T11:00' },
  ])('understands a time in $name', ({ clock, utc }) => {
    // Act
    const [year, month, day, hour, minute] = clock
    const result = nzTimeToDate(year, month, day, hour, minute)

    // Assert
    expect(result.toISOString()).toBe(`${utc}:00.000Z`)
  })
})
