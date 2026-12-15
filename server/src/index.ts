import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { app, getReadyDatabase } from './liveApp'

// Starts the server on Render and on your own computer. (Vercel doesn't use this file:
// it runs the app from api/index.ts and serves the built site itself.)

// Hosting services (like Render) tell us which port to use. Locally it's 3001.
const PORT = Number(process.env.PORT ?? 3001)

// The built React app. It only exists after running "npm run build" in client/.
const CLIENT_DIST = fileURLToPath(new URL('../../client/dist', import.meta.url))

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

// Start getting the database ready now, so the first quiz or go bag visit is quicker.
// A failure here is only logged: the next visit tries again.
getReadyDatabase().catch((error) => {
  console.error('The database is not ready yet:', error)
})
