import { fetchWithTimeout } from './fetchWithTimeout'

const TOKEN_URL =
  'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token'

// Tokens last 30 minutes. We get a new one a minute early, so one never runs out mid-request.
const DEFAULT_LIFETIME_SECONDS = 30 * 60
const RENEW_EARLY_MS = 60_000

// Logs in to OpenSky with an API client from your OpenSky account page, and gives back
// a function that hands out a login token, getting a new one when the old one is nearly done.
// `fetchFunction` defaults to the real fetch with a time limit, and `getNow` to the real
// clock. Tests pass in fake ones.
export function createOpenSkyLogin(
  clientId: string,
  clientSecret: string,
  fetchFunction: typeof fetch = fetchWithTimeout,
  getNow: () => number = Date.now,
) {
  let token: { value: string; renewAt: number } | null = null

  return async function getToken(): Promise<string> {
    if (token && getNow() < token.renewAt) return token.value

    const response = await fetchFunction(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
    })

    // The message never includes the secret.
    if (!response.ok) {
      throw new Error(`OpenSky login failed with status ${response.status}`)
    }

    const data = (await response.json()) as {
      access_token?: string
      expires_in?: number
    }
    if (!data.access_token) {
      throw new Error('OpenSky login gave back no token')
    }

    const lifetimeMs = (data.expires_in ?? DEFAULT_LIFETIME_SECONDS) * 1000
    token = {
      value: data.access_token,
      renewAt: getNow() + lifetimeMs - RENEW_EARLY_MS,
    }
    return token.value
  }
}
