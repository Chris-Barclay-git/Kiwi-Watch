import { useEmergencyAlerts } from '../../hooks/useEmergencyAlerts'
import { hasDataProblem } from '../../lib/hasDataProblem'
import { EmergencyAlertCard } from '../EmergencyAlertCard/EmergencyAlertCard'
import styles from './EmergencyBanner.module.css'

// Official Emergency Mobile Alerts (e.g. tsunami warnings), at the top of every page.
// When there are none, nothing shows. When we can't check, we say so.
export function EmergencyBanner() {
  const state = useEmergencyAlerts()
  const alerts = state.status === 'ready' ? state.data : []

  return (
    // role="alert" makes screen readers read this out as soon as it appears.
    <div className={styles.area} role="alert">
      {alerts.map((alert) => (
        <EmergencyAlertCard key={alert.id} alert={alert} />
      ))}

      {hasDataProblem(state) && (
        <p className={styles.note}>
          We couldn't check for Emergency Mobile Alerts.{' '}
          <a className={styles.link} href="https://www.civildefence.govt.nz">
            Check Civil Defence
          </a>
        </p>
      )}
    </div>
  )
}
