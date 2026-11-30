import type { Point } from '../../lib/projection'
import { MarkerButton } from '../MarkerButton/MarkerButton'
import { SatellitePicture } from '../SatelliteMarker/SatellitePicture'
import styles from './StationEdgeMarker.module.css'

interface StationEdgeMarkerProps {
  position: Point
  direction: number // degrees clockwise from north, from here to the station
  isSelected: boolean
  onSelect: () => void
}

// The space station when it isn't over the map: it sits on the edge,
// with an arrow showing which way it is from here.
export function StationEdgeMarker({
  position,
  direction,
  isSelected,
  onSelect,
}: StationEdgeMarkerProps) {
  return (
    <g transform={`translate(${position.x} ${position.y})`}>
      <MarkerButton
        label="The space station, off the map"
        isSelected={isSelected}
        onSelect={onSelect}
      >
        <path
          className={styles.arrow}
          d="M 0 -20 L 6 -13 L -6 -13 Z"
          transform={`rotate(${direction})`}
        />
        <g className={styles.bob}>
          <SatellitePicture purpose="station" />
        </g>
      </MarkerButton>
    </g>
  )
}
