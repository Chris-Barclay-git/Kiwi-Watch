import type { ReactNode } from 'react'
import styles from './MapNote.module.css'

// A small line of text under the map. Screen readers read it out when it changes.
export function MapNote({ children }: { children: ReactNode }) {
  return (
    <p className={styles.note} role="status">
      {children}
    </p>
  )
}
