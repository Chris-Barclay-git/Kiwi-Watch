import { projectToMap } from '../../lib/projection'
import type { Quake } from '../../types/quake'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import styles from './QuakeDot.module.css'

// How far the ripples spread, in map units. Bigger quakes spread further.
const SMALLEST_RIPPLE = 9 // for a magnitude 4.5
const RIPPLE_PER_MAGNITUDE = 4
const LARGEST_RIPPLE = 22

function rippleSize(magnitude: number): number {
  const size = SMALLEST_RIPPLE + (magnitude - 4.5) * RIPPLE_PER_MAGNITUDE
  return Math.min(Math.max(size, SMALLEST_RIPPLE), LARGEST_RIPPLE)
}

interface QuakeDotProps {
  quake: Quake
  isSelected: boolean
  onSelect: (quakeId: string) => void
}

// A quake at its epicentre: a small dot with rings rippling out from it, like shock waves.
// The magnitude is in the card that opens when it's picked.
export function QuakeDot({ quake, isSelected, onSelect }: QuakeDotProps) {
  const position = projectToMap(quake.latitude, quake.longitude)

  // Off the edge of the map (like the Kermadec Islands): nothing to draw.
  if (position === null) {
    return null
  }

  const ripple = rippleSize(quake.magnitude)

  return (
    <g transform={`translate(${position.x} ${position.y})`}>
      <MarkerButton
        label={`Magnitude ${quake.magnitude.toFixed(1)} quake, ${quake.locality}`}
        isSelected={isSelected}
        onSelect={() => onSelect(quake.id)}
      >
        {/* Two rings, one starting halfway through the other, so the ripple never stops */}
        <circle className={styles.ripple} r={ripple} />
        <circle className={`${styles.ripple} ${styles.second}`} r={ripple} />
        <circle className={styles.dot} r={3.5} />
      </MarkerButton>
    </g>
  )
}
