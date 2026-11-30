import { hasAlert } from '../../lib/placeVolcanoes'
import type { Volcano } from '../../types/volcano'
import styles from './VolcanoAlertList.module.css'

// Every volcano with an alert in place, highest level first (our server sends them that way).
export function VolcanoAlertList({ volcanoes }: { volcanoes: Volcano[] }) {
  return (
    <ul className={styles.list}>
      {volcanoes.filter(hasAlert).map((volcano) => (
        <li key={volcano.id} className={styles.alert}>
          <p className={styles.name}>{volcano.name}</p>
          <p className={styles.level}>Alert level {volcano.level} of 5</p>
          <p className={styles.text}>{volcano.activity}</p>
          <p className={styles.text}>{volcano.hazards}</p>
        </li>
      ))}
    </ul>
  )
}
