import { formatDayAndTime } from '../../lib/formatDayAndTime'
import type { PlacedPort } from '../../lib/placePorts'
import { MapCard } from '../MapCard/MapCard'
import styles from './TidePopup.module.css'

interface TidePopupProps {
  placedPort: PlacedPort
  onClose: () => void
}

// The card for one port, with its next high and low tides.
export function TidePopup({ placedPort, onClose }: TidePopupProps) {
  const { port, position, now } = placedPort

  return (
    <MapCard
      position={position}
      label={`${port.name} tides`}
      onClose={onClose}
    >
      <p className={styles.name}>{port.name}</p>
      <p className={styles.text}>The tide is {now.direction}</p>

      <ul className={styles.list}>
        {now.nextTides.map((tide) => (
          <li key={tide.time} className={styles.text}>
            {tide.kind === 'high' ? 'High' : 'Low'}:{' '}
            {formatDayAndTime(tide.time)} ({tide.height.toFixed(1)} m)
          </li>
        ))}
      </ul>

      <p className={styles.text}>A prediction. Not for navigation.</p>
    </MapCard>
  )
}
