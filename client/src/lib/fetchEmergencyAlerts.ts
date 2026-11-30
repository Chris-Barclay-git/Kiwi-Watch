import type { EmergencyAlert } from '../types/emergencyAlert'

// Asks our own server for the current or recent Emergency Mobile Alerts.
// `fetchFunction` defaults to the real fetch. Tests pass in a fake one.
export async function fetchEmergencyAlerts(
  fetchFunction: typeof fetch = fetch,
): Promise<EmergencyAlert[]> {
  const response = await fetchFunction('/api/emergency-alerts')

  // If the server says something went wrong, stop and report it.
  if (!response.ok) {
    throw new Error(`Server responded with status ${response.status}`)
  }

  return (await response.json()) as EmergencyAlert[]
}
