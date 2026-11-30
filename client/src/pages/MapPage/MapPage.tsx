import { useCallback, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { NzMap } from '../../components/NzMap/NzMap'
import { QuakeList } from '../../components/QuakeList/QuakeList'
import { WarningStatus } from '../../components/WarningStatus/WarningStatus'
import { useQuakes } from '../../hooks/useQuakes'
import { useWarnings } from '../../hooks/useWarnings'
import { formatClockTime } from '../../lib/formatClockTime'
import type { Point } from '../../lib/projection'
import { WARNING_PARAM } from '../../lib/warningMapPath'
import { warningsAtPoint } from '../../lib/warningsAtPoint'
import styles from './MapPage.module.css'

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

  // What is selected: a quake (by id) or a spot on the map that was clicked. null means none.
  // They live here so the map and the list can both use them.
  const [selectedQuakeId, setSelectedQuakeId] = useState<string | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<Point | null>(null)

  // "Show on map" on the warnings page brings you here with the warning's id in the address.
  const [searchParams, setSearchParams] = useSearchParams()
  const pickedWarning =
    warnings.find((warning) => warning.id === searchParams.get(WARNING_PARAM)) ??
    null

  // Look up the full quake from the selected id. "?? null" means none when nothing is selected.
  // A picked warning comes first, so only one card is ever open.
  const selectedQuake = pickedWarning
    ? null
    : (quakes.find((quake) => quake.id === selectedQuakeId) ?? null)

  // The warnings to show in the card, worst first.
  function findSelectedWarnings() {
    if (pickedWarning) return [pickedWarning]
    if (selectedPoint) return warningsAtPoint(warnings, selectedPoint)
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

  // Only one card is open at a time, so picking one closes the other.
  function selectQuake(quakeId: string | null) {
    setSelectedQuakeId(quakeId)
    setSelectedPoint(null)
    clearPickedWarning()
  }

  function selectPoint(point: Point) {
    setSelectedPoint(point)
    setSelectedQuakeId(null)
    clearPickedWarning()
  }

  // Closing a card means "select nothing". useCallback keeps the same function
  // between renders, so the popups' Escape-key listeners aren't re-created every time.
  const clearSelection = useCallback(() => {
    setSelectedQuakeId(null)
    setSelectedPoint(null)
    clearPickedWarning()
  }, [clearPickedWarning])

  const now = new Date()

  return (
    <div className={styles.layout}>
      <div className={styles.map}>
        <NzMap
          selectedQuake={selectedQuake}
          warnings={warnings}
          pickedWarningId={pickedWarning?.id ?? null}
          selectedWarnings={findSelectedWarnings()}
          now={now}
          onSelectPoint={selectPoint}
          onClosePopup={clearSelection}
        />

        <WarningStatus
          state={warningsState}
          hint="Tap a coloured area for details."
        />

        {warnings.length > 0 && (
          <p className={styles.allWarnings}>
            <Link to="/warnings">See all the warnings as a list</Link>
          </p>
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
            selectedQuakeId={selectedQuakeId}
            onSelectQuake={selectQuake}
            now={now}
          />
        )}
      </section>
    </div>
  )
}
