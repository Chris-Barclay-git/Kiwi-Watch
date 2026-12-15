import type { CelestrakList } from '../data/celestrakLists'

// Downloads each list and saves it. One at a time, and the first failure stops it:
// those are CelesTrak's rules. Gives back how many lines each list had.
export async function refreshCelestrakLists(
  lists: CelestrakList[],
  download: (url: string) => Promise<string>,
  save: (name: string, csv: string) => Promise<void>,
): Promise<Record<string, number>> {
  const lineCounts: Record<string, number> = {}

  for (const { name, url } of lists) {
    const csv = await download(url)
    await save(name, csv)
    lineCounts[name] = csv.trim().split('\n').length
  }

  return lineCounts
}
