import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { auth } from 'express-oauth2-jwt-bearer'
import { createApp } from './app'
import type { GoBagService, QuizService } from './app'
import { QUIZ_QUESTIONS } from './data/quizQuestions'
import { ORBITS_ALL, OWNERS_ALL, PURPOSE_LISTS } from './data/celestrakLists'
import type { CelestrakList } from './data/celestrakLists'
import { TIDE_PORTS } from './data/tidePorts'
import { db } from './db/connection'
import { findOrCreateUser } from './db/findOrCreateUser'
import { getNextQuestion } from './db/getNextQuestion'
import { getPackedItemIds } from './db/getPackedItemIds'
import { getProfile } from './db/getProfile'
import { setItemPacked } from './db/setItemPacked'
import { setupDatabase } from './db/setupDatabase'
import { submitAnswer } from './db/submitAnswer'
import { buildSatellites } from './lib/buildSatellites'
import { createReadyOnce } from './lib/createReadyOnce'
import { createDatabaseCache } from './lib/createDatabaseCache'
import { createCache } from './lib/createCache'
import { createCachedGetter } from './lib/createCachedGetter'
import { fetchCelestrakCsv } from './lib/fetchCelestrakCsv'
import { fetchEmergencyAlerts } from './lib/fetchEmergencyAlerts'
import { fetchPlanes } from './lib/fetchPlanes'
import { fetchPortTides } from './lib/fetchPortTides'
import { fetchQuakes } from './lib/fetchQuakes'
import { fetchShips } from './lib/fetchShips'
import { fetchVolcanoes } from './lib/fetchVolcanoes'
import { fetchWarnings } from './lib/fetchWarnings'
import type { EmergencyAlert } from './types/emergencyAlert'
import { findPurposes } from './lib/findPurposes'
import { getTides } from './lib/getTides'
import { prepareSatellites, satellitesInSky } from './lib/satellitesInSky'
import type { PreparedSatellite } from './lib/satellitesInSky'
import type { Plane } from './types/plane'
import type { Quake } from './types/quake'
import type { Satellite } from './types/satellite'
import type { Ship } from './types/ship'
import type { Tide } from './types/tide'
import type { Volcano } from './types/volcano'
import type { WarningsResult } from './types/warning'

// Hosting services (like Render) tell us which port to use. Locally it's 3001.
const PORT = Number(process.env.PORT ?? 3001)
const ONE_MINUTE = 60_000
const TWO_MINUTES = 2 * ONE_MINUTE
const FIVE_MINUTES = 5 * ONE_MINUTE
const TEN_MINUTES = 10 * ONE_MINUTE
const TWO_HOURS = 120 * ONE_MINUTE
const TWELVE_HOURS = 6 * TWO_HOURS
const ONE_WEEK = 14 * TWELVE_HOURS

// Where logins come from, and which API the tokens are for. These are public values.
// When the app is deployed, they can be set with environment variables instead.
const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN ?? 'koanga-chris.au.auth0.com'
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE ?? 'https://kiwi-watch/api'

// The built React app. It only exists after running "npm run build" in client/.
const CLIENT_DIST = fileURLToPath(new URL('../../client/dist', import.meta.url))

// The server starts without waiting for the database. If it's down, the quiz and the go bag
// show an error, saved downloads are kept in memory instead, and everything else works.
// It's made ready the first time it's needed, and tried again if that fails.
const getReadyDatabase = createReadyOnce(async () => {
  await setupDatabase(db, QUIZ_QUESTIONS)
  console.log('Database ready')
  return db
})

// Put the pieces together. Each one is: cache + outside service -> getter.
// Quakes can change any minute. Weather warnings and volcanoes change much less often.
const getQuakes = createCachedGetter(
  () => fetchQuakes(),
  createCache<Quake[]>(ONE_MINUTE),
)
const getWarnings = createCachedGetter(
  () => fetchWarnings(),
  createCache<WarningsResult>(FIVE_MINUTES),
)
const getVolcanoes = createCachedGetter(
  () => fetchVolcanoes(),
  createCache<Volcano[]>(FIVE_MINUTES),
)
const getEmergencyAlerts = createCachedGetter(
  () => fetchEmergencyAlerts(),
  createCache<EmergencyAlert[]>(ONE_MINUTE),
)

// adsb.fi's positions are usually less than a second old, and it allows one request a
// second. Each refresh makes 6 (one for each circle), so once a minute is plenty.
const getPlanes = createCachedGetter(
  () => fetchPlanes(),
  createDatabaseCache<Plane[]>(getReadyDatabase, 'planes', ONE_MINUTE),
  { retryAfterMs: ONE_MINUTE },
)

// Open Waters allows 120 requests a minute, and this makes 3.
const getShips = createCachedGetter(
  () => fetchShips(),
  createCache<Ship[]>(ONE_MINUTE),
  { retryAfterMs: ONE_MINUTE },
)

// CelesTrak doesn't answer cloud servers, so on the live site our GitHub Action downloads its
// lists twice a day (.github/workflows/refresh-satellites.yml) and saves them in the database.
// The server reads them from there. It only downloads them itself if the saved copy is too old,
// which works when running on your own computer.
function getCelestrakList({ name, url, maxAgeMs }: CelestrakList) {
  return createCachedGetter(
    () => fetchCelestrakCsv(url),
    createDatabaseCache<string>(getReadyDatabase, name, maxAgeMs),
    { retryAfterMs: TWO_HOURS },
  )
}

const getAllOrbits = getCelestrakList(ORBITS_ALL)
const getAllOwners = getCelestrakList(OWNERS_ALL)
const purposeSources = PURPOSE_LISTS.map(({ purpose, list }) => ({
  purpose,
  getOrbits: getCelestrakList(list),
}))

// Every working satellite (about 17,000), ready for working out where it is.
const getPreparedSatellites = createCachedGetter(
  async () => {
    // One list at a time, which is CelesTrak's rule.
    const orbitsCsv = await getAllOrbits()
    const catalogueCsv = await getAllOwners()
    const purposes = await findPurposes(purposeSources)
    return prepareSatellites(buildSatellites(orbitsCsv, catalogueCsv, purposes))
  },
  createCache<PreparedSatellite[]>(TWELVE_HOURS),
  { retryAfterMs: TEN_MINUTES },
)

// The few hundred in New Zealand's sky.
const getSatellitesInSky = createCachedGetter(
  async () => satellitesInSky(await getPreparedSatellites(), Date.now()),
  createCache<Satellite[]>(TWO_MINUTES),
)

// Internet satellites like Starlink are sent separately, because there are so many.
async function getSkySatellites(areInternet: boolean) {
  const satellites = await getSatellitesInSky()
  return satellites.filter(
    ({ purpose }) => (purpose === 'internet') === areInternet,
  )
}

// Tide tables don't change, so once a week is plenty. Each port has its own cache,
// so one that fails can be tried again without downloading the others.
const tideSources = TIDE_PORTS.map((port) => ({
  port,
  getPortTides: createCachedGetter(
    () => fetchPortTides(port),
    createDatabaseCache<Tide[]>(getReadyDatabase, `tides-${port.id}`, ONE_WEEK),
    { retryAfterMs: TEN_MINUTES },
  ),
}))

// Checks that a request comes with a valid login token for our API.
const requireLogin = auth({
  issuerBaseURL: `https://${AUTH0_DOMAIN}`,
  audience: AUTH0_AUDIENCE,
})

// The quiz and the go bag work out which user is asking from their Auth0 id.
// A user we haven't seen before is created the first time they use either.
async function findUser(auth0Id: string) {
  return findOrCreateUser(await getReadyDatabase(), auth0Id)
}

const quiz: QuizService = {
  getNextQuestion: async (auth0Id) =>
    getNextQuestion(db, await findUser(auth0Id)),
  submitAnswer: async (auth0Id, questionId, optionId) =>
    submitAnswer(db, await findUser(auth0Id), questionId, optionId),
  getProfile: async (auth0Id) => getProfile(db, await findUser(auth0Id)),
}

const goBag: GoBagService = {
  getPackedItemIds: async (auth0Id) =>
    getPackedItemIds(db, await findUser(auth0Id)),
  setItemPacked: async (auth0Id, itemId, packed) =>
    setItemPacked(db, await findUser(auth0Id), itemId, packed),
}

function start() {
  const app = createApp(
    getQuakes,
    getWarnings,
    getVolcanoes,
    getPlanes,
    getShips,
    () => getSkySatellites(false),
    () => getSkySatellites(true),
    () => getTides(tideSources, Date.now()),
    getEmergencyAlerts,
    quiz,
    goBag,
    requireLogin,
  )

  // When the React app has been built, serve it from here too, so one server
  // does everything. While developing there's no build, so Vite serves it instead.
  if (existsSync(CLIENT_DIST)) {
    app.use(express.static(CLIENT_DIST))

    // For any other page address (like /quiz), send the React app and let
    // its router show the right page. API addresses are left alone.
    app.use((request, response, next) => {
      if (request.method !== 'GET' || request.path.startsWith('/api')) {
        next()
        return
      }
      response.sendFile(`${CLIENT_DIST}/index.html`)
    })

    console.log('Serving the built client from', CLIENT_DIST)
  }

  app.listen(PORT, () => {
    console.log(`Kiwi Watch server running at http://localhost:${PORT}`)
  })
}

start()

// Start getting the database ready now, so the first quiz or go bag visit is quicker.
// A failure here is only logged: the next visit tries again.
getReadyDatabase().catch((error) => {
  console.error('The database is not ready yet:', error)
})
