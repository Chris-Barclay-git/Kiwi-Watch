import { formatWarningTime } from '../../lib/formatWarningTime'
import type { Warning } from '../../types/warning'
import styles from './WarningDetails.module.css'

// When a warning starts and ends, what to expect, and what to do.
// Used by the card on the map and by the warnings page.
export function WarningDetails({ warning }: { warning: Warning }) {
  return (
    <>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>From</dt>
          <dd>{formatWarningTime(warning.onset)}</dd>
        </div>
        <div className={styles.fact}>
          <dt>Until</dt>
          <dd>{formatWarningTime(warning.expires)}</dd>
        </div>
      </dl>

      <div className={styles.details}>
        {warning.description && <p>{warning.description}</p>}
        {warning.instruction && (
          <p>
            <strong>What to do:</strong> {warning.instruction}
          </p>
        )}
      </div>
    </>
  )
}
