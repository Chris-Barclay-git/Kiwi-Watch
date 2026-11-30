import type { Quake } from '../../types/quake'
import { projectToMap } from '../../lib/projection'
import { timeAgo } from '../../lib/timeAgo'
import { MapCard } from '../MapCard/MapCard'
import styles from './QuakePopup.module.css'

// Same threshold as the list: quakes at or above this get the coral badge.
const STRONG_MAGNITUDE = 4.5

interface QuakePopupProps {
  quake: Quake
  now: Date
  onClose: () => void
}

export function QuakePopup({ quake, now, onClose }: QuakePopupProps) {
  const badgeClass =
    quake.magnitude >= STRONG_MAGNITUDE
      ? `${styles.badge} ${styles.strong}`
      : styles.badge

  return (
    <MapCard
      position={projectToMap(quake.latitude, quake.longitude)}
      label={`Earthquake near ${quake.locality}`}
      onClose={onClose}
    >
      <div className={styles.headline}>
        <span className={badgeClass}>{quake.magnitude.toFixed(1)}</span>
        <span className={styles.locality}>{quake.locality}</span>
      </div>

      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>Depth</dt>
          <dd>{quake.depthKm} km</dd>
        </div>
        <div className={styles.fact}>
          <dt>Time</dt>
          <dd>{timeAgo(quake.time, now)}</dd>
        </div>
      </dl>
    </MapCard>
  )
}
