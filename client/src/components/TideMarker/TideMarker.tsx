import type { PlacedPort } from '../../lib/placePorts'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import styles from './TideMarker.module.css'

interface TideMarkerProps {
  placedPort: PlacedPort
  isSelected: boolean
  onSelect: (portId: string) => void
}

// A little wave at a port, with an arrow showing whether the tide is rising or falling.
export function TideMarker({
  placedPort,
  isSelected,
  onSelect,
}: TideMarkerProps) {
  const { port, position, now } = placedPort
  const isRising = now.direction === 'rising'

  return (
    <g transform={`translate(${position.x} ${position.y})`}>
      <MarkerButton
        label={`${port.name} tide, ${now.direction}`}
        isSelected={isSelected}
        onSelect={() => onSelect(port.id)}
      >
        <circle className={styles.drop} r={8} />
        <path
          className={styles.wave}
          d="M -5.5 4 q 1.8 -2.5 3.7 0 t 3.7 0 t 3.7 0"
        />
        <path
          className={isRising ? styles.rising : styles.falling}
          d={isRising ? 'M 0 -6 L 3.5 -1 L -3.5 -1 Z' : 'M 0 -1 L 3.5 -6 L -3.5 -6 Z'}
        />
      </MarkerButton>
    </g>
  )
}
