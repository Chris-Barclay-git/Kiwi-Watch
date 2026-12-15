import { compassDirection } from '../../lib/compassDirection'
import type { Point } from '../../lib/projection'
import type { Plane } from '../../types/plane'
import { Flag } from '../Flag/Flag'
import { MapCard } from '../MapCard/MapCard'
import styles from './PlanePopup.module.css'

const KMH_PER_METRE_PER_SECOND = 3.6

interface PlanePopupProps {
  plane: Plane
  position: Point
  onClose: () => void
}

// The card for one plane, pointing at its marker.
export function PlanePopup({ plane, position, onClose }: PlanePopupProps) {
  const name = plane.callsign ?? 'Plane with no callsign'

  return (
    <MapCard position={position} label={name} glides onClose={onClose}>
      <p className={styles.name}>{name}</p>
      {plane.country && (
        <p className={styles.text}>
          <Flag country={plane.country} height={12} /> {plane.country}
        </p>
      )}
      {plane.heading !== null && (
        <p className={styles.text}>Heading {compassDirection(plane.heading)}</p>
      )}
      {plane.speed !== null && (
        <p className={styles.text}>
          {Math.round(plane.speed * KMH_PER_METRE_PER_SECOND)} km/h
        </p>
      )}
      {plane.altitude !== null && (
        <p className={styles.text}>
          {Math.round(plane.altitude).toLocaleString('en-NZ')} m up
        </p>
      )}
    </MapCard>
  )
}
