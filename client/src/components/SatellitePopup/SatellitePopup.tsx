import { compassDirection } from '../../lib/compassDirection'
import { distanceKm } from '../../lib/globe'
import type { SatelliteLocation } from '../../lib/locateSatellite'
import type { Point } from '../../lib/projection'
import type { Satellite, SatellitePurpose } from '../../types/satellite'
import { Flag } from '../Flag/Flag'
import { MapCard } from '../MapCard/MapCard'
import styles from './SatellitePopup.module.css'

const PURPOSE_LABELS: Record<SatellitePurpose, string> = {
  station: 'Space station',
  weather: 'Watches the weather',
  earth: 'Takes pictures of the Earth',
  science: 'Does science',
  navigation: 'GPS, for finding your way',
  phone: 'Satellite phone calls',
  internet: 'Beams down the internet',
  other: 'Satellite',
}

// Roughly the middle of New Zealand, near Nelson.
const MIDDLE_OF_NZ = { latitude: -41.3, longitude: 173.3 }

function formatKm(km: number): string {
  return `${Math.round(km).toLocaleString('en-NZ')} km`
}

interface SatellitePopupProps {
  satellite: Satellite
  location: SatelliteLocation
  position: Point
  isOffMap?: boolean // true when the marker only points the way to it
  onClose: () => void
}

// The card for one thing in orbit, pointing at its marker.
export function SatellitePopup({
  satellite,
  location,
  position,
  isOffMap = false,
  onClose,
}: SatellitePopupProps) {
  return (
    <MapCard
      position={position}
      label={satellite.name}
      glides={!isOffMap}
      onClose={onClose}
    >
      <p className={styles.name}>{satellite.name}</p>
      <p className={styles.text}>{PURPOSE_LABELS[satellite.purpose]}</p>
      {satellite.owner && (
        <p className={styles.text}>
          <Flag country={satellite.owner} height={12} /> {satellite.owner}
        </p>
      )}
      <p className={styles.text}>{formatKm(location.altitudeKm)} up</p>
      <p className={styles.text}>Heading {compassDirection(location.heading)}</p>
      {isOffMap && (
        <p className={styles.text}>
          {formatKm(distanceKm(MIDDLE_OF_NZ, location))} from New Zealand
        </p>
      )}
    </MapCard>
  )
}
