import type { EmergencyAlertsState } from '../hooks/useEmergencyAlerts'

// Picks the note for the Emergency Mobile Alerts on the warnings page.
export function emergencyAlertsMessage(state: EmergencyAlertsState): string {
  if (state.status === 'loading') {
    return 'Checking for Emergency Mobile Alerts…'
  }
  if (state.status === 'error' || state.refreshFailed) {
    return "We couldn't check for Emergency Mobile Alerts."
  }
  if (state.data.length === 0) {
    return 'No Emergency Mobile Alerts right now.'
  }
  // The alerts themselves are in the banner at the top of every page.
  return 'See the red alert at the top of the page.'
}
