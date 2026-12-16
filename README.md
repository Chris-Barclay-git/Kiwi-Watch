# Kiwi Watch

A preppers' control centre for New Zealand: one map that brings together live
weather warnings, earthquakes, volcanoes, planes, ships, tides and satellites,
plus tools to help you get ready for an emergency.

**Live site:** https://kiwi-watch.vercel.app

I built Kiwi Watch on my own after graduating from Dev Academy Aotearoa, to
practise full stack TypeScript with real, messy public data.

<!-- Add a screenshot of the map here, for example: ![The Kiwi Watch map](docs/screenshot.png) -->

> Kiwi Watch is a hobby project, not an official warning service. In an
> emergency, follow [Civil Defence](https://www.civildefence.govt.nz) and
> [MetService](https://www.metservice.com).

## What it does

- **Live map of New Zealand** with layers you can switch on and off:
  - **Weather warnings** from MetService, drawn as coloured areas, with a
    warnings page that lists every active warning
  - **Earthquakes** and **volcano alert levels** from GeoNet, with a quakes
    page that lists recent quakes
  - **Planes** overhead, with flags and headings, from adsb.fi
  - **Ships** around the coast from Open Waters, with their positions
    estimated forward to now
  - **Tides** at 12 ports, from LINZ tide predictions
  - **Satellites**: a GitHub Action downloads about 17,000 working satellites
    from CelesTrak twice a day, the server narrows them to the ones over New Zealand, and the client moves them
    every second with satellite.js. It also shows the space station's next
    pass. Satellites just off the map show at its edges.
- **Emergency Mobile Alerts** from Civil Defence shown at the top of every page
- **Get ready** page with official emergency preparation links
- **Go bag checklist**: tick off what you've packed, saved to your account
- **Preparedness quiz** that earns XP and levels as you answer
- **Log in with Auth0** to save your go bag and quiz progress

## Built with

- **Client:** React, TypeScript, Vite, React Router, CSS Modules, satellite.js
- **Server:** Node.js, Express, TypeScript (run with tsx)
- **Database:** Knex with SQLite for local development and PostgreSQL (Neon)
  in production
- **Auth:** Auth0 (express-oauth2-jwt-bearer on the server)
- **Testing:** Vitest, with tests for the data parsing, caching and API
  helpers on both client and server
- **Hosting:** Vercel, with the server running in Sydney next to the
  database

## How it works

The Express server fetches each data source, turns it into a small, tidy
shape, and caches it so the public APIs aren't hit on every page load. The
React client asks the server's `/api/...` routes for each map layer.

The database holds two things:

- **Accounts:** each user's quiz answers, XP and go bag, keyed by their Auth0
  login. Users are created automatically the first time they log in.
- **Saved downloads** (`download_cache`): data with a daily limit or that's
  big, so it survives the server restarting and is shared by every copy of
  the server. That's planes, tide tables and the satellite lists.

The tables and quiz questions are created automatically on first use. The
server starts without waiting for the database. If the database is down, only
the quiz and go bag stop working, and saved downloads fall back to memory.

| Route                              | What it returns                         |
| ---------------------------------- | --------------------------------------- |
| `GET /api/warnings`                | Active MetService weather warnings      |
| `GET /api/quakes`                  | Recent earthquakes                      |
| `GET /api/volcanoes`               | Volcano alert levels                    |
| `GET /api/planes`                  | Planes over New Zealand                 |
| `GET /api/ships`                   | Ships near the coast                    |
| `GET /api/tides`                   | Tide times for 12 ports                 |
| `GET /api/satellites`              | Orbit data for satellites over NZ       |
| `GET /api/internet-satellites`     | Orbit data for internet satellites      |
| `GET /api/emergency-alerts`        | Current Emergency Mobile Alerts         |
| `GET /api/quiz/question`           | Next quiz question (logged in)          |
| `GET /api/quiz/profile`            | Your XP and level (logged in)           |
| `POST /api/quiz/answer`            | Submit an answer (logged in)            |
| `GET /api/go-bag`                  | Your packed items (logged in)           |
| `PUT /api/go-bag/:itemId`          | Mark an item packed or not (logged in)  |

## Running it locally

You'll need Node.js and an Auth0 application (a single page app plus an API).

1. Clone the repo and install the dependencies:

   ```bash
   git clone https://github.com/Chris-Barclay-git/Kiwi-Watch.git
   cd Kiwi-Watch
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

2. Create `client/.env` with your Auth0 details:

   ```
   VITE_AUTH0_DOMAIN=your-tenant.au.auth0.com
   VITE_AUTH0_CLIENT_ID=your-client-id
   VITE_AUTH0_AUDIENCE=your-api-identifier
   ```

   The server has the project's own Auth0 domain and audience built in. To
   use your own, set `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` as environment
   variables when you start it.

3. Start the client and server together:

   ```bash
   npm run dev
   ```

   The client runs at http://localhost:5173 and sends `/api` requests to the
   server on port 3001. Locally the server uses a SQLite file, so there's no
   database to set up.

To type check, run every test and build the client in one go:

```bash
npm run check
```

## Deploying

The site is hosted on Vercel, which deploys every push to `main`.
`vercel.json` tells it how to install and build, and
`scripts/build-vercel.mjs` packs the built client and the whole server (as one
file, with esbuild) into Vercel's Build Output layout. The server runs as a
Vercel Function in Sydney (`syd1`), next to the Neon database.

On Vercel, set `DATABASE_URL` (the Postgres connection string) and the three
`VITE_AUTH0_*` values. Add the same `DATABASE_URL` as a GitHub Actions secret
for the twice-daily satellite download (`.github/workflows/refresh-satellites.yml`):
CelesTrak doesn't answer cloud servers like Vercel's, so the server reads the
lists that Action saves in the database.

You can also run the server anywhere Node runs with `npm start --prefix
server`. It serves the built client from `client/dist`, uses Postgres when
`DATABASE_URL` is set, and listens on `PORT` (3001 by default).

## Data sources

Thanks to [MetService](https://www.metservice.com),
[GeoNet](https://www.geonet.org.nz),
[Civil Defence](https://www.civildefence.govt.nz),
[LINZ](https://www.linz.govt.nz),
[CelesTrak](https://celestrak.org),
[adsb.fi](https://adsb.fi) and
[Open Waters](https://openwaters.io) for their public data.

## Author

Chris Barclay: [GitHub](https://github.com/Chris-Barclay-git) ·
[LinkedIn](https://www.linkedin.com/in/chris-barclay-dev)
