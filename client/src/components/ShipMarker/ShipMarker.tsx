import type { Point } from '../../lib/projection'
import type { Ship } from '../../types/ship'
import { Flag } from '../Flag/Flag'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import styles from './ShipMarker.module.css'

// Slower than this (in knots) counts as stopped.
const MOVING_SPEED = 0.5

interface ShipMarkerProps {
  ship: Ship
  position: Point
  isSelected: boolean
  onSelect: (shipId: string) => void
}

// A little ship seen from above, pointing the way it's heading, with its country's flag.
// Moving ships leave a wake behind them.
export function ShipMarker({
  ship,
  position,
  isSelected,
  onSelect,
}: ShipMarkerProps) {
  const isMoving = ship.speed >= MOVING_SPEED

  return (
    // The position is a style, not an attribute, so the ship can glide to its next spot.
    <g
      className={styles.ship}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <MarkerButton
        label={`Ship ${ship.name}`}
        isSelected={isSelected}
        onSelect={() => onSelect(ship.id)}
      >
        <g transform={`rotate(${ship.heading ?? 0}) scale(0.75)`}>
          {isMoving && <path className={styles.wake} d="M -3 8 L -6 14 M 3 8 L 6 14" />}
          <path
            className={`${styles.hull} ${styles[ship.kind]}`}
            d="M 0 -9 C 4 -5 4.5 -2 4.5 2 L 4 8 L -4 8 L -4.5 2 C -4.5 -2 -4 -5 0 -9 Z"
          />
          <rect className={styles.cabin} x={-2.5} y={2} width={5} height={4} />
        </g>
        <Flag country={ship.country ?? ''} height={4} x={4} y={-8} />
      </MarkerButton>
    </g>
  )
}
