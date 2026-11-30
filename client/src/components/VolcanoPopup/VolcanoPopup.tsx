import type { Point } from '../../lib/projection'
import type { Volcano } from '../../types/volcano'
import { MapCard } from '../MapCard/MapCard'
import styles from './VolcanoPopup.module.css'

interface VolcanoPopupProps {
  volcano: Volcano
  position: Point
  onClose: () => void
}

// The card for one volcano, pointing at its marker.
export function VolcanoPopup({ volcano, position, onClose }: VolcanoPopupProps) {
  return (
    <MapCard
      position={position}
      label={`${volcano.name} volcano`}
      onClose={onClose}
    >
      <p className={styles.name}>{volcano.name}</p>
      <p className={styles.level}>Alert level {volcano.level} of 5</p>
      <p className={styles.text}>{volcano.activity}</p>
      <p className={styles.text}>{volcano.hazards}</p>
    </MapCard>
  )
}
