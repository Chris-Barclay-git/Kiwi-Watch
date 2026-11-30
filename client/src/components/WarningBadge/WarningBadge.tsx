import type { WarningLevel } from '../../types/warning'
import { WARNING_LEVEL_LABELS } from '../../data/warningLevels'
import styles from './WarningBadge.module.css'

// The coloured "Watch" / "Warning" label. Its colour matches the map.
export function WarningBadge({ level }: { level: WarningLevel }) {
  return (
    <span className={`${styles.badge} ${styles[level]}`}>
      {WARNING_LEVEL_LABELS[level]}
    </span>
  )
}
