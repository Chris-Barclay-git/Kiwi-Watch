import type { EmergencyAlert } from '../../types/emergencyAlert'
import styles from './EmergencyAlertCard.module.css'

// One official Emergency Mobile Alert.
export function EmergencyAlertCard({ alert }: { alert: EmergencyAlert }) {
  return (
    <section className={styles.banner}>
      {/* The feed holds recent alerts as well as current ones. */}
      <p className={styles.kind}>Current or recent Emergency Mobile Alert</p>
      <p className={styles.title}>{alert.title}</p>
      {alert.description && <p className={styles.text}>{alert.description}</p>}
      {alert.publishedAt && (
        <p className={styles.text}>Sent: {alert.publishedAt}</p>
      )}
      <a className={styles.link} href={alert.link}>
        Read the official alert
      </a>
    </section>
  )
}
