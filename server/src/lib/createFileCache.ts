import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

interface SavedValue<T> {
  value: T
  savedAt: number // time in milliseconds when it was saved
}

// Like createCache, but kept in a file so it survives the server restarting.
// CelesTrak asks us not to download the same thing twice, and while developing
// the server restarts every time a file is saved.
// `getNow` is the clock. It defaults to the real clock, and tests pass in a fake one.
export function createFileCache<T>(
  filePath: string,
  maxAgeMs: number,
  getNow: () => number = Date.now,
) {
  let saved: SavedValue<T> | null = null

  function readFile(): SavedValue<T> | null {
    try {
      return JSON.parse(readFileSync(filePath, 'utf8')) as SavedValue<T>
    } catch {
      return null // no file yet, or it can't be read
    }
  }

  // Gives back the saved value if it is still fresh, otherwise null.
  function get(): T | null {
    saved ??= readFile()
    if (saved === null) return null

    const ageMs = getNow() - saved.savedAt
    return ageMs < maxAgeMs ? saved.value : null
  }

  // Saves a value and starts its timer from now.
  function set(value: T): void {
    saved = { value, savedAt: getNow() }
    try {
      mkdirSync(dirname(filePath), { recursive: true })
      writeFileSync(filePath, JSON.stringify(saved))
    } catch (error) {
      console.error('Could not save the cache file', error)
    }
  }

  return { get, set }
}
