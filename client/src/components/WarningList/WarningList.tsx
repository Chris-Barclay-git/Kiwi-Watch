import { Link } from 'react-router'
import { compareWorstFirst } from '../../lib/compareWarnings'
import { warningMapPath } from '../../lib/warningMapPath'
import type { Warning } from '../../types/warning'
import { WarningBadge } from '../WarningBadge/WarningBadge'
import { WarningDetails } from '../WarningDetails/WarningDetails'
import styles from './WarningList.module.css'

// Every current warning, worst first. Each one opens to show its details.
// <details> and <summary> work with the keyboard and screen readers by themselves.
export function WarningList({ warnings }: { warnings: Warning[] }) {
  const warningsWorstFirst = [...warnings].sort(compareWorstFirst)

  return (
    <ul className={styles.list}>
      {warningsWorstFirst.map((warning) => (
        <li key={warning.id}>
          <details className={styles.warning}>
            <summary className={styles.summary}>
              <WarningBadge level={warning.level} />
              <span>
                <span className={styles.headline}>{warning.headline}</span>
                <span className={styles.area}>{warning.areaDescription}</span>
              </span>
            </summary>

            <WarningDetails warning={warning} />

            {/* A few warnings may come without a shape to draw. */}
            {warning.polygons.length > 0 && (
              <Link className={styles.mapLink} to={warningMapPath(warning.id)}>
                Show on map
              </Link>
            )}
          </details>
        </li>
      ))}
    </ul>
  )
}
