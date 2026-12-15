import { useNavigate } from 'react-router'
import { QuakeList } from '../../components/QuakeList/QuakeList'
import { useNow } from '../../hooks/useNow'
import { useQuakes } from '../../hooks/useQuakes'
import { formatClockTime } from '../../lib/formatClockTime'
import { quakeMapPath } from '../../lib/quakeMapPath'
import styles from './QuakesPage.module.css'

const CLOCK_EVERY_MS = 30_000 // keeps "5 min ago" up to date

// The list of recent quakes. Picking one shows it on the map.
export function QuakesPage() {
  const quakesState = useQuakes()
  const now = useNow(CLOCK_EVERY_MS)
  const navigate = useNavigate()

  return (
    <section className={styles.card} aria-labelledby="quakes-heading">
      <h2 id="quakes-heading" className={styles.title}>
        Recent quakes
      </h2>

      {quakesState.status === 'loading' && (
        <p className={styles.message} role="status">
          Loading quakes…
        </p>
      )}

      {quakesState.status === 'error' && (
        <p className={styles.message} role="status">
          Sorry, we couldn't load the quakes. Try refreshing the page.
        </p>
      )}

      {quakesState.status === 'ready' && (
        <>
          <p className={styles.updated}>
            Pick a quake to see it on the map. Updated{' '}
            {formatClockTime(quakesState.updatedAt)}
          </p>

          <QuakeList
            quakes={quakesState.quakes}
            selectedQuakeId={null}
            onSelectQuake={(id) => navigate(quakeMapPath(id))}
            now={now}
          />
        </>
      )}
    </section>
  )
}
