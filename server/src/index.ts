import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { auth } from 'express-oauth2-jwt-bearer'
import { createApp } from './app'
import type { GoBagService, QuizService } from './app'
import { QUIZ_QUESTIONS } from './data/quizQuestions'
import { SATELLITE_GROUPS } from './data/satelliteGroups'
import { TIDE_PORTS } from './data/tidePorts'
import { db } from './db/connection'
import { findOrCreateUser } from './db/findOrCreateUser'
import { getNextQuestion } from './db/getNextQuestion'
import { getPackedItemIds } from './db/getPackedItemIds'
import { getProfile } from './db/getProfile'
import { setItemPacked } from './db/setItemPacked'
import { setupDatabase } from './db/setupDatabase'
import { submitAnswer } from './db/submitAnswer'
import { createCache } from './lib/createCache'
import { createFileCache } from './lib/createFileCache'
import { createCachedGetter } from './lib/createCachedGetter'
import {
  catalogueUrl,
  fetchCelestrakCsv,
  orbitsUrl,
} from './lib/fetchCelestrakCsv'
import { fetchEmergencyAlerts } from './lib/fetchEmergencyAlerts'
import { fetchPlanes } from './lib/fetchPlanes'
import { fetchPortTides } from './lib/fetchPortTides'
import { fetchQuakes } from './lib/fetchQuakes'
import { fetchShips } from './lib/fetchShips'
import { fetchVolcanoes } from './lib/fetchVolcanoes'
import { fetchWarnings } from './lib/fetchWarnings'
import type { EmergencyAlert } from './types/emergencyAlert'
import { getSatellites } from './lib/getSatellites'
import { getTides } from './lib/getTides'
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
const FIVE_MINUTES = 5 * ONE_MINUTE
const TEN_MINUTES = 10 * ONE_MINUTE
const ELEVEN_MINUTES = 11 * ONE_MINUTE
const TWO_HOURS = 120 * ONE_MINUTE
const TWELVE_HOURS = 6 * TWO_HOURS
const ONE_WEEK = 14 * TWELVE_HOURS

// Where things we shouldn't download too often are kept.
const CACHE_FOLDER = fileURLToPath(new URL('../.cache', import.meta.url))

// Where logins come from, and which API the tokens are for. These are public values.
// When the app is deployed, they can be set with environment variables instead.
const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN ?? 'koanga-chris.au.auth0.com'
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE ?? 'https://kiwi-watch/api'

// The built React app. It only exists after running "npm run build" in client/.
const CLIENT_DIST = fileURLToPath(new URL('../../client/dist', import.meta.url))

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

// OpenSky lets us spend 400 credits a day, and our map costs 3 each time.
// Asking every 11 minutes uses 393 at most.
const getPlanes = createCachedGetter(
  () => fetchPlanes(),
  createCache<Plane[]>(ELEVEN_MINUTES),
  { retryAfterMs: ELEVEN_MINUTES },
)

// OpenSeaFeed's free list is brought up to date every 10 minutes, and it's a big download.
const getShips = createCachedGetter(
  () => fetchShips(),
  createCache<Ship[]>(TEN_MINUTES),
  { retryAfterMs: ONE_MINUTE },
)

// CelesTrak updates every two hours and asks us not to download more than we need.
// Orbits barely change in half a day, and who owns a satellite hardly ever does.
const satelliteSources = SATELLITE_GROUPS.map((group) => ({
  group,
  getOrbits: createCachedGetter(
    () => fetchCelestrakCsv(orbitsUrl(group.name)),
    createFileCache<string>(
      `${CACHE_FOLDER}/orbits-${group.name}.json`,
      TWELVE_HOURS,
    ),
    { retryAfterMs: TWO_HOURS },
  ),
  getCatalogue: createCachedGetter(
    () => fetchCelestrakCsv(catalogueUrl(group.name)),
    createFileCache<string>(
      `${CACHE_FOLDER}/catalogue-${group.name}.json`,
      ONE_WEEK,
    ),
    { retryAfterMs: TWO_HOURS },
  ),
}))

// Kept for a little while so people asking at the same moment share one answer.
const getAllSatellites = createCachedGetter(
  () => getSatellites(satelliteSources),
  createCache<Satellite[]>(TEN_MINUTES),
  { retryAfterMs: TWO_HOURS },
)

// Tide tables don't change, so once a week is plenty. Each port has its own cache,
// so one that fails can be tried again without downloading the others.
const tideSources = TIDE_PORTS.map((port) => ({
  port,
  getPortTides: createCachedGetter(
    () => fetchPortTides(port),
    createFileCache<Tide[]>(`${CACHE_FOLDER}/tides-${port.id}.json`, ONE_WEEK),
    { retryAfterMs: TEN_MINUTES },
  ),
}))

// Checks that a request comes with a valid login token for our API.
const requireLogin = auth({
  issuerBaseURL: `https://${AUTH0_DOMAIN}`,
  audience: AUTH0_AUDIENCE,
})

// Get the database ready first, then start listening for requests.
async function start() {
  await setupDatabase(db, QUIZ_QUESTIONS)
  console.log('Database ready')

  // The quiz and the go bag work out which user is asking from their Auth0 id.
  // A user we haven't seen before is created the first time they use either.
  const quiz: QuizService = {
    getNextQuestion: async (auth0Id) =>
      getNextQuestion(db, await findOrCreateUser(db, auth0Id)),
    submitAnswer: async (auth0Id, questionId, optionId) =>
      submitAnswer(
        db,
        await findOrCreateUser(db, auth0Id),
        questionId,
        optionId,
      ),
    getProfile: async (auth0Id) =>
      getProfile(db, await findOrCreateUser(db, auth0Id)),
  }

  const goBag: GoBagService = {
    getPackedItemIds: async (auth0Id) =>
      getPackedItemIds(db, await findOrCreateUser(db, auth0Id)),
    setItemPacked: async (auth0Id, itemId, packed) =>
      setItemPacked(db, await findOrCreateUser(db, auth0Id), itemId, packed),
  }

  const app = createApp(
    getQuakes,
    getWarnings,
    getVolcanoes,
    getPlanes,
    getShips,
    getAllSatellites,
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

start().catch((error) => {
  console.error('The server could not start:', error)
  process.exit(1)
})
