import type { Point } from '../../lib/projection'
import type { Satellite } from '../../types/satellite'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import { SatellitePicture } from '../SatelliteMarker/SatellitePicture'
import styles from './EdgeMarker.module.css'

interface EdgeMarkerProps {
  satellite: Satellite
  position: Point
  direction: number // degrees clockwise from north, from here to the satellite
  isSelected: boolean
  onSelect: (satelliteId: string) => void
}

// A satellite that isn't over the map: it sits on the edge,
// with an arrow showing which way it is from here.
export function EdgeMarker({
  satellite,
  position,
  direction,
  isSelected,
  onSelect,
}: EdgeMarkerProps) {
  const isStation = satellite.purpose === 'station'

  return (
    // The position is a style, not an attribute, so it can glide to its next spot.
    <g
      className={styles.marker}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
    >
      <MarkerButton
        label={`${satellite.name}, off the map`}
        isSelected={isSelected}
        onSelect={() => onSelect(satellite.id)}
      >
        {/* The space station is drawn bigger than the others */}
        <g transform={`scale(${isStation ? 1 : 0.75})`}>
          <path
            className={styles.arrow}
            d="M 0 -20 L 6 -13 L -6 -13 Z"
            transform={`rotate(${direction})`}
          />
          <g className={styles.bob}>
            <SatellitePicture purpose={satellite.purpose} />
          </g>
        </g>
      </MarkerButton>
    </g>
  )
}
