import { usePolledData } from '../../hooks/usePolledData'
import { fetchEmergencyAlerts } from '../../lib/fetchEmergencyAlerts'
import styles from './EmergencyBanner.module.css'

const REFRESH_EVERY_MS = 60_000 // one minute, the same as the server's cache

function loadAlerts() {
  return fetchEmergencyAlerts()
}

// Official Emergency Mobile Alerts (e.g. tsunami warnings), at the top of every page.
// When there are none, nothing shows. When we can't check, we say so.
export function EmergencyBanner() {
  const state = usePolledData(loadAlerts, REFRESH_EVERY_MS)

  const alerts = state.status === 'ready' ? state.data : []
  const couldNotCheck =
    state.status === 'error' || (state.status === 'ready' && state.refreshFailed)

  return (
    // role="alert" makes screen readers read this out as soon as it appears.
    <div className={styles.area} role="alert">
      {alerts.map((alert) => (
        <section key={alert.id} className={styles.banner}>
          {/* The feed holds recent alerts as well as current ones. */}
          <p className={styles.kind}>Current or recent Emergency Mobile Alert</p>
          <p className={styles.title}>{alert.title}</p>
          {alert.description && (
            <p className={styles.text}>{alert.description}</p>
          )}
          {alert.publishedAt && (
            <p className={styles.text}>Sent: {alert.publishedAt}</p>
          )}
          <a className={styles.link} href={alert.link}>
            Read the official alert
          </a>
        </section>
      ))}

      {couldNotCheck && (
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
