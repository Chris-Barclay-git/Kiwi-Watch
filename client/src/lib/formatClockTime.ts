// Turns a time into a short clock time, like "11:50 am".
export function formatClockTime(time: Date): string {
  return time.toLocaleTimeString('en-NZ', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
