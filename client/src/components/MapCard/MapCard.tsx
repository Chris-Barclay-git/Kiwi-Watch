import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { popupPlacement } from '../../lib/popupPlacement'
import type { PopupPlacement } from '../../lib/popupPlacement'
import { MAP_HEIGHT, MAP_WIDTH } from '../../lib/projection'
import type { Point } from '../../lib/projection'
import styles from './MapCard.module.css'

interface MapCardProps {
  position: Point | null // the spot on the map to point at, or null if it's off the map
  label: string // what screen readers call the card
  glides?: boolean // true when the spot moves along, so the card should too
  onClose: () => void
  children: ReactNode
}

// The info card that sits on top of the map and points at a spot.
// Quakes and volcanoes each put their own details inside it.
export function MapCard({
  position,
  label,
  glides = false,
  onClose,
  children,
}: MapCardProps) {
  // Close when the Escape key is pressed. The cleanup removes the listener afterwards.
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  // On the map: sit on the marker (as a percentage, so it scales with the map).
  // Off the map: no marker to point at, so sit at the top-centre instead.
  const anchorStyle = position
    ? {
        left: `${(position.x / MAP_WIDTH) * 100}%`,
        top: `${(position.y / MAP_HEIGHT) * 100}%`,
      }
    : { left: '50%', top: '4%' }

  const placement: PopupPlacement = position
    ? popupPlacement(position, MAP_WIDTH, MAP_HEIGHT)
    : { vertical: 'below', horizontal: 'center' }

  const cardClass = `${styles.card} ${styles[placement.vertical]} ${styles[placement.horizontal]}`

  return (
    <div
      className={glides ? `${styles.anchor} ${styles.glides}` : styles.anchor}
      style={anchorStyle}
    >
      <div className={cardClass} role="group" aria-label={label}>
        <button
          type="button"
          className={styles.close}
          aria-label="Close"
          onClick={onClose}
        >
          ×
        </button>

        {children}

        {!position && <p className={styles.note}>Off the edge of the map</p>}
        {position && <span className={styles.tail} />}
      </div>
    </div>
  )
}
