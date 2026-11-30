import { describe, expect, it } from 'vitest'
import { fetchEmergencyAlerts } from '../lib/fetchEmergencyAlerts'

describe('fetchEmergencyAlerts', () => {
  it('asks the server for /api/emergency-alerts and returns what it sends', async () => {
    // Arrange
    let requestedUrl = ''
    const alerts = [{ id: 'alert-1' }]
    const fakeFetch = (async (url: string) => {
      requestedUrl = url
      return new Response(JSON.stringify(alerts))
    }) as typeof fetch

    // Act
    const result = await fetchEmergencyAlerts(fakeFetch)

    // Assert
    expect(requestedUrl).toBe('/api/emergency-alerts')
    expect(result).toEqual(alerts)
  })

  it('throws an error when the server responds with a failure status', async () => {
    // Arrange
    const fakeFetch = (async () =>
      new Response('Bad gateway', { status: 502 })) as typeof fetch

    // Act
    const act = () => fetchEmergencyAlerts(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow('Server responded with status 502')
  })
})
