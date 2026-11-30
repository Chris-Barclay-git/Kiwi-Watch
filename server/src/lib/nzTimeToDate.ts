const HOUR_MS = 60 * 60_000

const NZ_HOUR = new Intl.DateTimeFormat('en-NZ', {
  timeZone: 'Pacific/Auckland',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  hourCycle: 'h23',
})

// The date and time on a New Zealand clock, as if it were UTC, in milliseconds.
// That makes it easy to compare with another clock time.
function nzClock(moment: number): number {
  const parts = NZ_HOUR.formatToParts(moment)
  const read = (type: string) =>
    Number(parts.find((part) => part.type === type)?.value)

  return Date.UTC(
    read('year'),
    read('month') - 1,
    read('day'),
    read('hour'),
    read('minute'),
  )
}

// Turns a time on a New Zealand clock into a real moment, whatever time zone the server is in.
// New Zealand is 13 hours ahead of UTC in summer and 12 in winter, so we see which one fits.
export function nzTimeToDate(
  year: number,
  month: number, // 1 is January
  day: number,
  hour: number,
  minute: number,
): Date {
  const clock = Date.UTC(year, month - 1, day, hour, minute)
  const summer = clock - 13 * HOUR_MS
  const winter = clock - 12 * HOUR_MS

  return new Date(nzClock(summer) === clock ? summer : winter)
}
