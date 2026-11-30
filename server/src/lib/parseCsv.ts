// Reads simple CSV text (no quoted commas) into one object per row,
// using the first line as the names.
export function parseCsv(text: string): Record<string, string>[] {
  const [headerLine, ...lines] = text.trim().split(/\r?\n/)
  const names = headerLine.split(',')

  return lines
    .filter((line) => line !== '')
    .map((line) => {
      const values = line.split(',')
      return Object.fromEntries(
        names.map((name, index) => [name, values[index] ?? '']),
      )
    })
}
