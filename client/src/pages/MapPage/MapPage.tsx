import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { EdgeMarker } from '../../components/EdgeMarker/EdgeMarker'
import { LayerBar } from '../../components/LayerBar/LayerBar'
import { MapNote } from '../../components/MapNote/MapNote'
import { NzMap } from '../../components/NzMap/NzMap'
import { PlaneMarker } from '../../components/PlaneMarker/PlaneMarker'
import { PlanePopup } from '../../components/PlanePopup/PlanePopup'
import { QuakeList } from '../../components/QuakeList/QuakeList'
import { SatelliteMarker } from '../../components/SatelliteMarker/SatelliteMarker'
import { SatellitePopup } from '../../components/SatellitePopup/SatellitePopup'
import { ShipMarker } from '../../components/ShipMarker/ShipMarker'
import { ShipPopup } from '../../components/ShipPopup/ShipPopup'
import { VolcanoStatus } from '../../components/VolcanoStatus/VolcanoStatus'
import { WarningStatus } from '../../components/WarningStatus/WarningStatus'
import { useLayers } from '../../hooks/useLayers'
import { useNow } from '../../hooks/useNow'
import { usePlanes } from '../../hooks/usePlanes'
import { useQuakes } from '../../hooks/useQuakes'
import { useShips } from '../../hooks/useShips'
import { useSpace } from '../../hooks/useSpace'
import { useTides } from '../../hooks/useTides'
import { useVolcanoes } from '../../hooks/useVolcanoes'
import { useWarnings } from '../../hooks/useWarnings'
import { formatClockTime } from '../../lib/formatClockTime'
import { placePlanes } from '../../lib/placePlanes'
import { placePorts } from '../../lib/placePorts'
import { placeShips } from '../../lib/placeShips'
import { placeVolcanoes } from '../../lib/placeVolcanoes'
import { planesMessage } from '../../lib/planesMessage'
import { isInsideMap } from '../../lib/projection'
import type { Point } from '../../lib/projection'
import { shipsMessage } from '../../lib/shipsMessage'
import {
  internetMessage,
  satellitesMessage,
  stationMessage,
} from '../../lib/spaceMessages'
import { tidesMessage } from '../../lib/tidesMessage'
import { WARNING_PARAM } from '../../lib/warningMapPath'
import { warningsAtPoint } from '../../lib/warningsAtPoint'
import styles from './MapPage.module.css'

// What is selected on the map: a quake, a volcano, a port, a plane, a ship,
// something in orbit, or a spot that was clicked. null means nothing.
// It's one value, so only one card can be open at a time.
type Selection =
  | { kind: 'quake'; id: string }
  | { kind: 'volcano'; id: string }
  | { kind: 'port'; id: string }
  | { kind: 'plane'; id: string }
  | { kind: 'ship'; id: string }
  | { kind: 'satellite'; id: string }
  | { kind: 'spot'; point: Point }
  | null

// How often moving things are brought up to date. Their markers take this long to glide
// to the next spot (the "1s" in their CSS), so the two must match.
const MOVE_EVERY_MS = 1_000

// How often the clock is checked when nothing is moving.
const IDLE_EVERY_MS = 30_000

// The home page: the NZ map with its warnings, and the list of recent quakes.
export function MapPage() {
  // The quakes from our server. This is "loading", "error", or "ready" with a list.
  const quakesState = useQuakes()

  // Until the quakes arrive, we work with an empty list.
  const quakes = quakesState.status === 'ready' ? quakesState.quakes : []

  // The weather warnings, loaded the same way.
  const warningsState = useWarnings()
  const warnings =
    warningsState.status === 'ready' ? warningsState.warnings : []

  // The volcanoes, and where each one goes on the map.
  const volcanoesState = useVolcanoes()
  const placedVolcanoes =
    volcanoesState.status === 'ready'
      ? placeVolcanoes(volcanoesState.data).onMap
      : []

  // Which kinds of information are switched on.
  const { layers, toggleLayer } = useLayers()

  // The planes, moved along to where they should be by now.
  const isMoving =
    layers.planes ||
    layers.ships ||
    layers.satellites ||
    layers.internetSatellites ||
    layers.spaceStation
  const now = useNow(isMoving ? MOVE_EVERY_MS : IDLE_EVERY_MS)

  // Markers glide towards this moment, so they arrive at the right place at the right time.
  // Aiming for "now" would leave them always a little behind.
  const glideTarget = new Date(now.getTime() + MOVE_EVERY_MS)

  const planesState = usePlanes(layers.planes)
  const placedPlanes =
    layers.planes && planesState.status === 'ready'
      ? placePlanes(planesState.data, glideTarget)
      : []

  // The ports, and what their tides are doing.
  const tidesState = useTides(layers.tides)
  const placedPorts =
    layers.tides && tidesState.status === 'ready'
      ? placePorts(tidesState.data.ports, now)
      : []

  // The ships.
  const shipsState = useShips(layers.ships)
  const placedShips =
    layers.ships && shipsState.status === 'ready'
      ? placeShips(shipsState.data, glideTarget)
      : []

  // The satellites and the space station.
  const space = useSpace(layers, glideTarget)

  // What is selected. It lives here so the map and the list can both use it.
  const [selection, setSelection] = useState<Selection>(null)

  // "Show on map" on the warnings page brings you here with the warning's id in the address.
  const [searchParams, setSearchParams] = useSearchParams()
  const pickedWarning =
    warnings.find((warning) => warning.id === searchParams.get(WARNING_PARAM)) ??
    null

  // With Weather off, a warning picked on the warnings page still shows.
  function findWarningsOnMap() {
    if (layers.weather) return warnings
    return pickedWarning ? [pickedWarning] : []
  }
  const warningsOnMap = findWarningsOnMap()

  // A picked warning comes first, so nothing else is selected at the same time.
  const selected = pickedWarning ? null : selection

  const selectedQuake =
    selected?.kind === 'quake'
      ? (quakes.find((quake) => quake.id === selected.id) ?? null)
      : null

  const selectedPlane =
    selected?.kind === 'plane'
      ? placedPlanes.find(({ plane }) => plane.id === selected.id)
      : undefined

  const selectedShip =
    selected?.kind === 'ship'
      ? placedShips.find(({ ship }) => ship.id === selected.id)
      : undefined

  const everythingInSpace = [
    ...space.overMap,
    ...space.nearby,
    ...space.internetOverMap,
    ...(space.station ? [space.station] : []),
  ]
  const selectedSatellite =
    selected?.kind === 'satellite'
      ? everythingInSpace.find(({ satellite }) => satellite.id === selected.id)
      : undefined

  // The warnings to show in the card, worst first.
  function findSelectedWarnings() {
    if (pickedWarning) return [pickedWarning]
    if (selected?.kind === 'spot') {
      return warningsAtPoint(warningsOnMap, selected.point)
    }
    return []
  }

  // Takes the picked warning out of the address, leaving anything else there alone.
  const clearPickedWarning = useCallback(() => {
    setSearchParams(
      (params) => {
        params.delete(WARNING_PARAM)
        return params
      },
      { replace: true },
    )
  }, [setSearchParams])

  function select(newSelection: Selection) {
    setSelection(newSelection)
    clearPickedWarning()
  }

  // Closing a card means "select nothing". useCallback keeps the same function
  // between renders, so the popups' Escape-key listeners aren't re-created every time.
  const clearSelection = useCallback(() => {
    setSelection(null)
    clearPickedWarning()
  }, [clearPickedWarning])

  // Everything that sails or flies, as map markers.
  function drawMovingMarkers() {
    const { station } = space
    const onSelectSatellite = (id: string) => select({ kind: 'satellite', id })

    return (
      <>
        {placedShips.map(({ ship, position }) => (
          <ShipMarker
            key={ship.id}
            ship={ship}
            position={position}
            isSelected={ship.id === selectedShip?.ship.id}
            onSelect={(id) => select({ kind: 'ship', id })}
          />
        ))}

        {placedPlanes.map(({ plane, position }) => (
          <PlaneMarker
            key={plane.id}
            plane={plane}
            position={position}
            isSelected={plane.id === selectedPlane?.plane.id}
            onSelect={(id) => select({ kind: 'plane', id })}
          />
        ))}

        {[...space.internetOverMap, ...space.overMap].map(({ satellite, location, position }) => (
          <SatelliteMarker
            key={satellite.id}
            satellite={satellite}
            location={location}
            position={position}
            isSelected={satellite.id === selectedSatellite?.satellite.id}
            onSelect={onSelectSatellite}
          />
        ))}

        {space.nearby.map(({ satellite, position, direction }) => (
          <EdgeMarker
            key={satellite.id}
            satellite={satellite}
            position={position}
            direction={direction}
            isSelected={satellite.id === selectedSatellite?.satellite.id}
            onSelect={onSelectSatellite}
          />
        ))}

        {station?.isOverMap && (
          <SatelliteMarker
            satellite={station.satellite}
            location={station.location}
            position={station.position}
            isSelected={selectedSatellite === station}
            onSelect={onSelectSatellite}
          />
        )}

        {station && !station.isOverMap && (
          <EdgeMarker
            satellite={station.satellite}
            position={station.position}
            direction={station.direction}
            isSelected={selectedSatellite === station}
            onSelect={onSelectSatellite}
          />
        )}
      </>
    )
  }

  // The card for the selected ship, plane, satellite or space station.
  function drawMovingCard() {
    if (selectedPlane) {
      return (
        <PlanePopup
          key={selectedPlane.plane.id}
          plane={selectedPlane.plane}
          position={selectedPlane.position}
          onClose={clearSelection}
        />
      )
    }
    if (selectedShip) {
      return (
        <ShipPopup
          key={selectedShip.ship.id}
          ship={selectedShip.ship}
          position={selectedShip.position}
          now={now}
          onClose={clearSelection}
        />
      )
    }
    if (selectedSatellite) {
      return (
        <SatellitePopup
          key={selectedSatellite.satellite.id}
          satellite={selectedSatellite.satellite}
          location={selectedSatellite.location}
          position={selectedSatellite.position}
          isOffMap={
            !isInsideMap(
              selectedSatellite.location.latitude,
              selectedSatellite.location.longitude,
            )
          }
          onClose={clearSelection}
        />
      )
    }
    return null
  }

  return (
    <div className={styles.layout}>
      <div className={styles.map}>
        <LayerBar layers={layers} onToggle={toggleLayer} />

        <NzMap
          selectedQuake={selectedQuake}
          warnings={warningsOnMap}
          pickedWarningId={pickedWarning?.id ?? null}
          selectedWarnings={findSelectedWarnings()}
          volcanoes={layers.volcanoes ? placedVolcanoes : []}
          selectedVolcanoId={selected?.kind === 'volcano' ? selected.id : null}
          onSelectVolcano={(id) => select({ kind: 'volcano', id })}
          ports={placedPorts}
          selectedPortId={selected?.kind === 'port' ? selected.id : null}
          onSelectPort={(id) => select({ kind: 'port', id })}
          movingMarkers={drawMovingMarkers()}
          movingCard={drawMovingCard()}
          now={now}
          onSelectPoint={(point) => select({ kind: 'spot', point })}
          onClosePopup={clearSelection}
        />

        {layers.weather ? (
          <WarningStatus
            state={warningsState}
            hint="Tap a coloured area for details."
          />
        ) : (
          // A plain green map must never look like "no warnings".
          <p className={styles.hiddenNote}>Weather warnings are hidden.</p>
        )}

        {warnings.length > 0 && (
          <p className={styles.allWarnings}>
            <Link to="/warnings">See all the warnings as a list</Link>
          </p>
        )}

        {layers.volcanoes && <VolcanoStatus state={volcanoesState} />}

        {layers.tides && (
          <MapNote>{tidesMessage(tidesState, placedPorts.length)}</MapNote>
        )}

        {layers.planes && (
          <MapNote>{planesMessage(planesState, placedPlanes.length)}</MapNote>
        )}

        {layers.ships && (
          <MapNote>{shipsMessage(shipsState, placedShips.length)}</MapNote>
        )}

        {layers.spaceStation && (
          <MapNote>
            {stationMessage(
              space.state,
              space.station?.isOverMap ?? false,
              space.nextStationTime,
            )}
          </MapNote>
        )}

        {layers.satellites && (
          <MapNote>
            {satellitesMessage(
              space.state,
              space.overMap.length,
              space.nearby.length,
            )}
          </MapNote>
        )}

        {layers.internetSatellites && (
          <MapNote>
            {internetMessage(space.internetState, space.internetOverMap.length)}
          </MapNote>
        )}
      </div>

      <section className={styles.panel} aria-labelledby="recent-quakes-heading">
        <h2 id="recent-quakes-heading" className={styles.panelTitle}>
          Recent quakes
        </h2>

        {quakesState.status === 'ready' && (
          <p className={styles.updated}>
            Updated {formatClockTime(quakesState.updatedAt)}
          </p>
        )}

        {quakesState.status === 'loading' && (
          <p className={styles.message}>Loading quakes…</p>
        )}

        {quakesState.status === 'error' && (
          <p className={styles.message}>
            Sorry, we couldn't load the quakes. Try refreshing the page.
          </p>
        )}

        {quakesState.status === 'ready' && (
          <QuakeList
            quakes={quakes}
            selectedQuakeId={selectedQuake?.id ?? null}
            onSelectQuake={(id) => select({ kind: 'quake', id })}
            now={now}
          />
        )}
      </section>
    </div>
  )
}
