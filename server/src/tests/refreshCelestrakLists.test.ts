import { describe, expect, it } from 'vitest'
import type { CelestrakList } from '../data/celestrakLists'
import { refreshCelestrakLists } from '../lib/refreshCelestrakLists'

const LISTS: CelestrakList[] = [
  { name: 'orbits-all', url: 'https://example.com/orbits', maxAgeMs: 1 },
  { name: 'catalogue-all', url: 'https://example.com/owners', maxAgeMs: 1 },
]

describe('refreshCelestrakLists', () => {
  it('downloads and saves every list, in order', async () => {
    // Arrange
    const saved: string[] = []
    const download = async (url: string) => `OBJECT_NAME\n${url}\n`

    // Act
    const lineCounts = await refreshCelestrakLists(
      LISTS,
      download,
      async (name) => {
        saved.push(name)
      },
    )

    // Assert
    expect(saved).toEqual(['orbits-all', 'catalogue-all'])
    expect(lineCounts).toEqual({ 'orbits-all': 2, 'catalogue-all': 2 })
  })

  it('stops at the first failure, as CelesTrak asks', async () => {
    // Arrange
    const asked: string[] = []
    const download = async (url: string) => {
      asked.push(url)
      throw new Error('CelesTrak responded with status 403')
    }

    // Act
    const act = () => refreshCelestrakLists(LISTS, download, async () => {})

    // Assert
    await expect(act()).rejects.toThrow('status 403')
    expect(asked).toEqual(['https://example.com/orbits'])
  })
})
