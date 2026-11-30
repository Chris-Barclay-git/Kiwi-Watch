import type { WarningsState } from '../../hooks/useWarnings'
import { formatClockTime } from '../../lib/formatClockTime'
import { warningsMessage } from '../../lib/warningsMessage'
import styles from './WarningStatus.module.css'

interface WarningStatusProps {
  state: WarningsState
  hint: string // what to say when there are warnings to look at
}

// A note that says whether the weather warnings have loaded.
export function WarningStatus({ state, hint }: WarningStatusProps) {
  const isError = state.status === 'error'

  return (
    <div className={isError ? `${styles.note} ${styles.error}` : styles.note}>
      {/* role="status" makes screen readers read the message out when it changes.
          The time is outside it, so it isn't read out on every refresh. */}
      <p className={styles.message} role="status">
        {warningsMessage(state, hint)}
        {isError && (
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
