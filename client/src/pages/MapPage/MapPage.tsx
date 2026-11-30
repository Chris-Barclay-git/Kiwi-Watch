import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { LayerBar } from '../../components/LayerBar/LayerBar'
import { MapNote } from '../../components/MapNote/MapNote'
import { NzMap } from '../../components/NzMap/NzMap'
import { PlaneMarker } from '../../components/PlaneMarker/PlaneMarker'
import { PlanePopup } from '../../components/PlanePopup/PlanePopup'
import { QuakeList } from '../../components/QuakeList/QuakeList'
import { VolcanoStatus } from '../../components/VolcanoStatus/VolcanoStatus'
import { WarningStatus } from '../../components/WarningStatus/WarningStatus'
import { useLayers } from '../../hooks/useLayers'
import { useNow } from '../../hooks/useNow'
import { usePlanes } from '../../hooks/usePlanes'
import { useQuakes } from '../../hooks/useQuakes'
import { useVolcanoes } from '../../hooks/useVolcanoes'
import { useWarnings } from '../../hooks/useWarnings'
import { formatClockTime } from '../../lib/formatClockTime'
import { placePlanes } from '../../lib/placePlanes'
import { placeVolcanoes } from '../../lib/placeVolcanoes'
import { planesMessage } from '../../lib/planesMessage'
import type { Point } from '../../lib/projection'
import { WARNING_PARAM } from '../../lib/warningMapPath'
import { warningsAtPoint } from '../../lib/warningsAtPoint'
import styles from './MapPage.module.css'

// What is selected on the map: a quake, a volcano, a plane, or a spot that was clicked. null means nothing.
// It's one value, so only one card can be open at a time.
type Selection =
  | { kind: 'quake'; id: string }
  | { kind: 'volcano'; id: string }
  | { kind: 'plane'; id: string }
  | { kind: 'spot'; point: Point }
  | null

// How often times and moving things are brought up to date.
const MOVE_EVERY_MS = 5_000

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
  const now = useNow(MOVE_EVERY_MS)
  const planesState = usePlanes(layers.planes)
  const placedPlanes =
    layers.planes && planesState.status === 'ready'
      ? placePlanes(planesState.data, now)
      : []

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
          skyMarkers={placedPlanes.map(({ plane, position }) => (
            <PlaneMarker
              key={plane.id}
              plane={plane}
              position={position}
              isSelected={plane.id === selectedPlane?.plane.id}
              onSelect={(id) => select({ kind: 'plane', id })}
            />
          ))}
          skyCard={
            selectedPlane && (
              <PlanePopup
                key={selectedPlane.plane.id}
                plane={selectedPlane.plane}
                position={selectedPlane.position}
                onClose={clearSelection}
              />
            )
          }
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

        {layers.planes && (
          <MapNote>{planesMessage(planesState, placedPlanes.length)}</MapNote>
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
