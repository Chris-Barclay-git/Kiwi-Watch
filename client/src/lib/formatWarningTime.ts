// Turns a time from MetService into something short, like "Tue, 5:00 pm".
// If it can't be read as a time, we show it as it came.
export function formatWarningTime(time: string): string {
  const date = new Date(time)
  if (Number.isNaN(date.getTime())) {
    return time
  }
  return date.toLocaleString('en-NZ', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  })
}
