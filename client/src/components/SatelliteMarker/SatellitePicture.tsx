import type { SatellitePurpose } from '../../types/satellite'
import styles from './SatelliteMarker.module.css'

// A drawing of a satellite or space station, pointing up (north).
export function SatellitePicture({ purpose }: { purpose: SatellitePurpose }) {
  if (purpose === 'station') {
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

  return (
    <>
      <rect className={styles.panel} x={-10} y={-3} width={6} height={6} />
      <rect className={styles.panel} x={4} y={-3} width={6} height={6} />
      <rect className={styles.body} x={-3.5} y={-5} width={7} height={10} rx={2} />
    </>
  )
}
