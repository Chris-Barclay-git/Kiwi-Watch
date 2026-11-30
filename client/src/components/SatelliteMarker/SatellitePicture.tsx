import type { SatelliteKind } from '../../types/satellite'
import styles from './SatelliteMarker.module.css'

// A drawing of each kind of thing in orbit, pointing up (north).
export function SatellitePicture({ kind }: { kind: SatelliteKind }) {
  if (kind === 'station') {
    return (
      <>
        {/* Four solar panels on a long beam, with the living space in the middle */}
        <path className={styles.beam} d="M -11 0 L 11 0" />
        <rect className={styles.panel} x={-12} y={-8} width={4} height={16} />
        <rect className={styles.panel} x={-7} y={-8} width={4} height={16} />
        <rect className={styles.panel} x={3} y={-8} width={4} height={16} />
        <rect className={styles.panel} x={8} y={-8} width={4} height={16} />
        <rect
          className={styles.body}
          x={-2}
          y={-5}
          width={4}
          height={10}
          rx={2}
        />
      </>
    )
  }

  if (kind === 'rocket') {
    return (
      <path
        className={styles.body}
        d="M 0 -8 C 3 -5 3 -3 3 4 L 5 7 L -5 7 L -3 4 C -3 -3 -3 -5 0 -8 Z"
      />
    )
  }

  if (kind === 'debris') {
    return <path className={styles.body} d="M -4 -2 L 1 -5 L 5 0 L 2 5 L -3 3 Z" />
  }

  return (
    <>
      <rect className={styles.panel} x={-10} y={-3} width={6} height={6} />
      <rect className={styles.panel} x={4} y={-3} width={6} height={6} />
      <rect className={styles.body} x={-3.5} y={-5} width={7} height={10} rx={2} />
    </>
  )
}
