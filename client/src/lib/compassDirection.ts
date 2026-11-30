const DIRECTIONS = [
  'north',
  'north-east',
  'east',
  'south-east',
  'south',
  'south-west',
  'west',
  'north-west',
]

// Turns degrees clockwise from north into words, e.g. 90 is "east".
export function compassDirection(degrees: number): string {
  const step = Math.round(degrees / 45)
  return DIRECTIONS[((step % 8) + 8) % 8]
}
