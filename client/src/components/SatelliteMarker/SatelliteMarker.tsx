import type { SatelliteLocation } from '../../lib/locateSatellite'
import type { Point } from '../../lib/projection'
import type { Satellite } from '../../types/satellite'
import { Flag } from '../Flag/Flag'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import { SatellitePicture } from './SatellitePicture'
import styles from './SatelliteMarker.module.css'

interface SatelliteMarkerProps {
  satellite: Satellite
  location: SatelliteLocation
  position: Point
  isSelected: boolean
  onSelect: (satelliteId: string) => void
}

// Something in orbit that is over the map. The little arrow shows which way it's going.
export function SatelliteMarker({
  satellite,
  location,
  position,
  isSelected,
  onSelect,
}: SatelliteMarkerProps) {
  // There are so many internet satellites that they're drawn small, without a flag.
  const isInternet = satellite.purpose === 'internet'

  return (
    // The position is a style, not an attribute, so it can glide to its next spot.
    <g
      className={styles.satellite}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <MarkerButton
        label={satellite.name}
        isSelected={isSelected}
        onSelect={() => onSelect(satellite.id)}
      >
        <g
          transform={`rotate(${location.heading}) scale(${isInternet ? 0.5 : 1})`}
        >
          <path className={styles.arrow} d="M 0 -17 L 4 -12 L -4 -12 Z" />
          <SatellitePicture purpose={satellite.purpose} />
        </g>
        {!isInternet && (
          <Flag country={satellite.owner ?? ''} height={4} x={6} y={-12} />
        )}
      </MarkerButton>
    </g>
  )
}
