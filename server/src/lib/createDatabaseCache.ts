import type { Knex } from 'knex'

interface SavedValue<T> {
  value: T
  savedAt: number // time in milliseconds when it was saved
}

// Like createCache, but the value is also kept in the database, so it isn't lost when
// the server restarts or goes to sleep, and every copy of the server can share it.
// We use it for downloads that have a daily limit or are big.
// If the database can't be reached, it carries on with its own copy in memory.
// `getNow` is the clock. It defaults to the real clock, and tests pass in a fake one.
export function createDatabaseCache<T>(
  getDatabase: () => Promise<Knex>,
  key: string, // the name it's saved under, e.g. "planes"
  maxAgeMs: number,
  getNow: () => number = Date.now,
) {
  // Our own copy, so we don't have to ask the database every time.
  let saved: SavedValue<T> | null = null

  function freshValue(): T | null {
    if (saved === null) return null
    return getNow() - saved.savedAt < maxAgeMs ? saved.value : null
  }

  // Gives back the saved value if it is still fresh, otherwise null.
  async function get(): Promise<T | null> {
    if (freshValue() !== null) return freshValue()

    // Ours is missing or old, but another copy of the server may have saved a newer one.
    try {
      const db = await getDatabase()
      const row = await db('download_cache').where({ key }).first()
      if (row) {
        saved = { value: JSON.parse(row.value), savedAt: Number(row.saved_at) }
      }
    } catch (error) {
      console.error(`Could not read ${key} from the database:`, error)
    }

    return freshValue()
  }

  // Saves a value and starts its timer from now.
  async function set(value: T): Promise<void> {
    saved = { value, savedAt: getNow() }

    try {
      const db = await getDatabase()
      await db('download_cache')
        .insert({ key, value: JSON.stringify(value), saved_at: saved.savedAt })
        .onConflict('key')
        .merge()
    } catch (error) {
      console.error(`Could not save ${key} to the database:`, error)
    }
  }

  return { get, set }
}
