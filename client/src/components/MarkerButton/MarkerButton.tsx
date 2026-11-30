import type { KeyboardEvent, ReactNode } from 'react'
import styles from './MarkerButton.module.css'

interface MarkerButtonProps {
  label: string // read out by screen readers, and shown as a tooltip
  isSelected: boolean
  onSelect: () => void
  children: ReactNode
}

// Makes a drawing on the map work like a button.
// SVG shapes aren't real buttons, so we handle the keyboard ourselves.
export function MarkerButton({
  label,
  isSelected,
  onSelect,
  children,
}: MarkerButtonProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault() // stops Space from scrolling the page
      onSelect()
    }
  }

  return (
    <g
      className={styles.marker}
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      aria-label={label}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
    >
      <title>{label}</title>

      {/* An invisible circle, so there's more to tap. It shows when focused. */}
      <circle className={styles.target} r={12} />

      {children}
    </g>
  )
}
