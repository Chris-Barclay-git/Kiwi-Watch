import type { KeyboardEvent } from 'react'
import type { Point } from '../../lib/projection'
import type { Volcano } from '../../types/volcano'
import styles from './VolcanoMarker.module.css'

// Levels 1 and 2. From 3 up it's an eruption, and they all look the same here.
const UNREST_CLASSES: Record<number, string> = {
  1: styles.minor,
  2: styles.heightened,
}

// The most puffs of smoke a volcano can have.
const MAX_PUFFS = 3

interface VolcanoMarkerProps {
  volcano: Volcano
  position: Point
  isSelected: boolean
  onSelect: (volcanoId: string) => void
}

// A little cartoon volcano. Higher alert levels get hotter colours and more smoke.
export function VolcanoMarker({
  volcano,
  position,
  isSelected,
  onSelect,
}: VolcanoMarkerProps) {
  const levelClass = UNREST_CLASSES[volcano.level] ?? styles.erupting
  const puffCount = Math.min(volcano.level, MAX_PUFFS)

  // SVG shapes aren't real buttons, so we handle the keyboard ourselves.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault() // stops Space from scrolling the page
      onSelect(volcano.id)
    }
  }

  return (
    <g
      className={`${styles.volcano} ${levelClass}`}
      transform={`translate(${position.x} ${position.y})`}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={`${volcano.name} volcano, alert level ${volcano.level}`}
      onClick={() => onSelect(volcano.id)}
      onKeyDown={handleKeyDown}
    >
      <title>{`${volcano.name}: alert level ${volcano.level}`}</title>

      {/* An invisible circle, so there's more to tap. It shows when focused. */}
      <circle className={styles.target} r={12} />

      {/* Smoke, drawn first so it rises from behind the top */}
      {Array.from({ length: puffCount }, (_, index) => (
        <circle
          key={index}
          className={styles.puff}
          cx={(index - 1) * 2}
          cy={-8}
          r={3.5}
          style={{ animationDelay: `${index * 0.8}s` }}
        />
      ))}

      <path className={styles.mountain} d="M -10 8 L -3.5 -6 L 3.5 -6 L 10 8 Z" />
      <path className={styles.lava} d="M -3.5 -6 L 3.5 -6 L 6 0 L 2.5 -1.5 L 0 2 L -2.5 -1.5 L -6 0 Z" />
    </g>
  )
}
