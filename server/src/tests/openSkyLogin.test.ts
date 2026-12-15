import { describe, expect, it } from 'vitest'
import { createOpenSkyLogin } from '../lib/openSkyLogin'

const THIRTY_MINUTES = 30 * 60_000

// A fake OpenSky login that hands out "token-1", "token-2" and so on,
// and notes what each request sent.
function makeFakeLogin(sent: { url: string; body: string }[] = []) {
  return (async (url: string, init?: RequestInit) => {
    sent.push({ url, body: String(init?.body) })
    return new Response(
      JSON.stringify({
        access_token: `token-${sent.length}`,
        expires_in: 1800,
      }),
    )
  }) as typeof fetch
}

describe('createOpenSkyLogin', () => {
  it('logs in with the API client id and secret', async () => {
    // Arrange
    const sent: { url: string; body: string }[] = []
    const getToken = createOpenSkyLogin(
      'kiwi-api-client',
      'shh',
      makeFakeLogin(sent),
    )

    // Act
    const token = await getToken()

    // Assert
    expect(token).toBe('token-1')
    expect(sent[0].url).toContain('auth.opensky-network.org')
    expect(Object.fromEntries(new URLSearchParams(sent[0].body))).toEqual({
      grant_type: 'client_credentials',
      client_id: 'kiwi-api-client',
      client_secret: 'shh',
    })
  })

  it('reuses the token until it is nearly out of time', async () => {
    // Arrange
    let now = 0
    const getToken = createOpenSkyLogin(
      'id',
      'secret',
      makeFakeLogin(),
      () => now,
    )
    await getToken()

    // Act
    now = THIRTY_MINUTES - 2 * 60_000
    const stillFirst = await getToken()
    now = THIRTY_MINUTES - 30_000
    const renewed = await getToken()

    // Assert
    expect(stillFirst).toBe('token-1')
    expect(renewed).toBe('token-2')
  })

  it('throws an error when OpenSky refuses the login', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Unauthorized', { status: 401 })) as typeof fetch
    const getToken = createOpenSkyLogin('id', 'wrong secret', fakeFetch)

    // Act
    const act = () => getToken()

    // Assert
    await expect(act()).rejects.toThrow('OpenSky login failed with status 401')
    await expect(act()).rejects.not.toThrow('wrong secret')
  })
})
