import { useEffect, useRef } from 'react'
import { WARNING_LEVEL_LABELS } from '../../data/warningLevels'
import type { Warning } from '../../types/warning'
import { WarningBadge } from '../WarningBadge/WarningBadge'
import { WarningDetails } from '../WarningDetails/WarningDetails'
import styles from './WarningPopup.module.css'

interface WarningPopupProps {
  warnings: Warning[] // every warning covering the clicked spot, worst first
  onClose: () => void
}

export function WarningPopup({ warnings, onClose }: WarningPopupProps) {
  const cardRef = useRef<HTMLDivElement>(null)

  // When the card opens, scroll it into view if it is off the screen (handy on phones).
  useEffect(() => {
    cardRef.current?.scrollIntoView({ block: 'nearest' })
  }, [])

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

  const hasSeveral = warnings.length > 1

  // One warning is described by its own name; several are described by how many there are.
  const cardLabel = hasSeveral
    ? `${warnings.length} weather alerts here`
    : `${WARNING_LEVEL_LABELS[warnings[0].level]} for ${warnings[0].areaDescription}`

  // The card sits just below the map, so it never covers the land.
  return (
    <div
      ref={cardRef}
      className={styles.card}
      role="group"
      aria-label={cardLabel}
    >
      <button
        type="button"
        className={styles.close}
        aria-label="Close"
        onClick={onClose}
      >
        ×
      </button>

      {hasSeveral && (
        <p className={styles.count}>{warnings.length} alerts here</p>
      )}

      {warnings.map((warning) => (
        <section key={warning.id} className={styles.warning}>
          <div className={styles.headline}>
            <WarningBadge level={warning.level} />
            <span className={styles.title}>{warning.headline}</span>
          </div>

          <p className={styles.area}>{warning.areaDescription}</p>

          <WarningDetails warning={warning} />
        </section>
      ))}
    </div>
  )
}
