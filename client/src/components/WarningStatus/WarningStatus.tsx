import type { WarningsState } from '../../hooks/useWarnings'
import { formatClockTime } from '../../lib/formatClockTime'
import { hasWarningsProblem, warningsMessage } from '../../lib/warningsMessage'
import styles from './WarningStatus.module.css'

interface WarningStatusProps {
  state: WarningsState
  hint: string // what to say when there are warnings to look at
}

// A note that says whether the weather warnings have all loaded.
export function WarningStatus({ state, hint }: WarningStatusProps) {
  const hasProblem = hasWarningsProblem(state)

  return (
    <div className={hasProblem ? `${styles.note} ${styles.problem}` : styles.note}>
      {/* role="status" makes screen readers read the message out when it changes.
          The time is outside it, so it isn't read out on every refresh. */}
      <p className={styles.message} role="status">
        {warningsMessage(state, hint)}
        {hasProblem && (
          <>
            {' '}
            <a
              href="https://www.metservice.com/warnings/home"
              className={styles.link}
            >
              Check MetService
            </a>
          </>
        )}
      </p>

      {state.status === 'ready' && (
        <p className={styles.updated}>
          Updated {formatClockTime(state.updatedAt)}
        </p>
      )}
    </div>
  )
}
