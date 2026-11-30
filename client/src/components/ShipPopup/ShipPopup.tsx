import { compassDirection } from '../../lib/compassDirection'
import type { Point } from '../../lib/projection'
import { timeAgo } from '../../lib/timeAgo'
import type { Ship, ShipKind } from '../../types/ship'
import { Flag } from '../Flag/Flag'
import { MapCard } from '../MapCard/MapCard'
import styles from './ShipPopup.module.css'

const KIND_LABELS: Record<ShipKind, string> = {
  cargo: 'Cargo ship',
  tanker: 'Tanker',
  passenger: 'Passenger ship or ferry',
  fishing: 'Fishing boat',
  working: 'Tug or work boat',
}

interface ShipPopupProps {
  ship: Ship
  position: Point
  now: Date
  onClose: () => void
}

// The card for one ship, pointing at its marker.
export function ShipPopup({ ship, position, now, onClose }: ShipPopupProps) {
  return (
    <MapCard position={position} label={ship.name} glides onClose={onClose}>
      <p className={styles.name}>{ship.name}</p>
      <p className={styles.text}>{KIND_LABELS[ship.kind]}</p>
      {ship.country && (
        <p className={styles.text}>
          <Flag country={ship.country} height={12} /> {ship.country}
        </p>
      )}
      <p className={styles.text}>
        {ship.speed.toFixed(1)} knots
        {ship.heading !== null && `, heading ${compassDirection(ship.heading)}`}
      </p>
      {ship.destination && (
        <p className={styles.text}>Going to: {ship.destination}</p>
      )}
      <p className={styles.text}>Seen {timeAgo(ship.seenAt, now)}</p>
    </MapCard>
  )
}
