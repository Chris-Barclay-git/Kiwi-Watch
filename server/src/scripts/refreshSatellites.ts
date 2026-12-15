import { CELESTRAK_LISTS } from '../data/celestrakLists'
import { db } from '../db/connection'
import { createTables } from '../db/createTables'
import { saveDownload } from '../db/saveDownload'
import { fetchCelestrakCsv } from '../lib/fetchCelestrakCsv'
import { refreshCelestrakLists } from '../lib/refreshCelestrakLists'

// Downloads CelesTrak's satellite lists and saves them in the database, where the server
// reads them. Our GitHub Action runs this twice a day, because CelesTrak doesn't answer
// cloud servers like Render's:  npm run refresh-satellites
// DATABASE_URL says which database. Without it, this saves to the local SQLite file.
try {
  await createTables(db)
  const lineCounts = await refreshCelestrakLists(
    CELESTRAK_LISTS,
    (url) => fetchCelestrakCsv(url),
    (name, csv) => saveDownload(db, name, csv, Date.now()),
  )
  console.log('Saved satellite lists:')
  for (const [name, lines] of Object.entries(lineCounts)) {
    console.log(`  ${name}: ${lines} lines`)
  }
} catch (error) {
  // Only the message: a full database error could include part of its address.
  console.error(
    'Could not refresh the satellite lists:',
    (error as Error).message,
  )
  process.exitCode = 1
} finally {
  await db.destroy()
}
