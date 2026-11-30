import { fetchEmergencyAlerts } from '../lib/fetchEmergencyAlerts'
import type { EmergencyAlert } from '../types/emergencyAlert'
import { usePolledData } from './usePolledData'
import type { PolledData } from './usePolledData'

export type EmergencyAlertsState = PolledData<EmergencyAlert[]>

const REFRESH_EVERY_MS = 60_000 // one minute, the same as the server's cache

function loadAlerts() {
  return fetchEmergencyAlerts()
}

// Official Emergency Mobile Alerts (e.g. tsunami warnings), kept up to date.
export function useEmergencyAlerts(): EmergencyAlertsState {
  return usePolledData(loadAlerts, REFRESH_EVERY_MS)
}
