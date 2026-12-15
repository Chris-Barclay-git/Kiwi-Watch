import type { Point } from '../../lib/projection'
import type { Plane } from '../../types/plane'
import { Flag } from '../Flag/Flag'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import styles from './PlaneMarker.module.css'

// A plane seen from above, nose pointing up (north).
const PLANE_PATH =
  'M 0 -8 C 1.6 -8 1.8 -5 1.8 -3 L 8 2 L 8 4 L 1.8 2 L 1.4 5.4 L 3.6 7.4 L 3.6 8.6 L 0 7.6 L -3.6 8.6 L -3.6 7.4 L -1.4 5.4 L -1.8 2 L -8 4 L -8 2 L -1.8 -3 C -1.8 -5 -1.6 -8 0 -8 Z'

interface PlaneMarkerProps {
  plane: Plane
  position: Point
  isSelected: boolean
  onSelect: (planeId: string) => void
}

// A little plane pointing the way it's flying, with its country's flag.
export function PlaneMarker({
  plane,
  position,
  isSelected,
  onSelect,
}: PlaneMarkerProps) {
  return (
    // The position is a style, not an attribute, so the plane can glide to its next spot.
    <g
      className={styles.plane}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <MarkerButton
        label={`Plane ${plane.callsign ?? ''} from ${plane.country ?? 'an unknown country'}`}
        isSelected={isSelected}
        onSelect={() => onSelect(plane.id)}
      >
        <g transform={`rotate(${plane.heading ?? 0}) scale(0.8)`}>
          <path className={styles.body} d={PLANE_PATH} />
        </g>
        <Flag country={plane.country ?? ''} height={4} x={4} y={-8} />
      </MarkerButton>
    </g>
  )
}
