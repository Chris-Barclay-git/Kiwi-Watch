import type { Knex } from 'knex'

// Saves a download in the database under a name, replacing any older copy.
// createDatabaseCache reads it back. `savedAt` is in milliseconds, like Date.now().
export async function saveDownload(
  db: Knex,
  key: string,
  value: unknown,
  savedAt: number,
): Promise<void> {
  await db('download_cache')
    .insert({ key, value: JSON.stringify(value), saved_at: savedAt })
    .onConflict('key')
    .merge()
}
