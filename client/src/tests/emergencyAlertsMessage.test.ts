import { describe, expect, it } from 'vitest'
import type { EmergencyAlertsState } from '../hooks/useEmergencyAlerts'
import { emergencyAlertsMessage } from '../lib/emergencyAlertsMessage'

const READY: EmergencyAlertsState = {
  status: 'ready',
  data: [],
  refreshFailed: false,
  updatedAt: new Date('2026-11-30T00:00:00Z'),
}
const ALERT = {
  id: '1',
  title: 'Tsunami warning',
  description: '',
  link: 'https://www.civildefence.govt.nz',
  publishedAt: '',
}

describe('emergencyAlertsMessage', () => {
  it.each<{ name: string; state: EmergencyAlertsState; text: string }>([
    // Arrange
    { name: 'loading', state: { status: 'loading' }, text: 'Checking' },
    { name: 'an error', state: { status: 'error' }, text: "couldn't check" },
    {
      name: 'a failed refresh',
      state: { ...READY, refreshFailed: true },
      text: "couldn't check",
    },
    { name: 'no alerts', state: READY, text: 'No Emergency Mobile Alerts' },
    {
      name: 'an alert',
      state: { ...READY, data: [ALERT] },
      text: 'red alert at the top',
    },
  ])('explains $name', ({ state, text }) => {
    // Act
    const result = emergencyAlertsMessage(state)

    // Assert
    expect(result).toContain(text)
  })
})
