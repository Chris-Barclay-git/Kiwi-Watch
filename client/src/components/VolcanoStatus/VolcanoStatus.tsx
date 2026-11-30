import type { VolcanoesState } from '../../hooks/useVolcanoes'
import { hasDataProblem } from '../../lib/hasDataProblem'
import { placeVolcanoes } from '../../lib/placeVolcanoes'
import { volcanoesMessage } from '../../lib/volcanoesMessage'
import styles from './VolcanoStatus.module.css'

interface VolcanoStatusProps {
  state: VolcanoesState
  showOffMap?: boolean // false where the volcanoes are already listed by name
}

// A note that says whether the volcano alert levels have loaded,
// and names any volcano that is off the edge of the map.
export function VolcanoStatus({
  state,
  showOffMap = true,
}: VolcanoStatusProps) {
  const offMap =
    showOffMap && state.status === 'ready' ? placeVolcanoes(state.data).offMap : []

  return (
    <div className={styles.note}>
      <p className={styles.text} role="status">
        {volcanoesMessage(state)}
        {hasDataProblem(state) && (
          <>
            {' '}
            <a
              href="https://www.geonet.org.nz/volcano"
              className={styles.link}
            >
              Check GeoNet
            </a>
          </>
        )}
      </p>

      {offMap.map((volcano) => (
        <p key={volcano.id} className={styles.text}>
          Off the map: {volcano.name}, volcano alert level {volcano.level}
        </p>
      ))}
    </div>
  )
}
