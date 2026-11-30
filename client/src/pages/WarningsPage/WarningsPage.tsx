import { WarningList } from '../../components/WarningList/WarningList'
import { WarningStatus } from '../../components/WarningStatus/WarningStatus'
import { useWarnings } from '../../hooks/useWarnings'
import styles from './WarningsPage.module.css'

// Every current weather warning as a list, for anyone who can't (or doesn't want to) use the map.
export function WarningsPage() {
  const warningsState = useWarnings()

  return (
    <section className={styles.card} aria-labelledby="warnings-heading">
      <h2 id="warnings-heading" className={styles.title}>
        Weather warnings
      </h2>

      <WarningStatus
        state={warningsState}
        hint="Pick a warning for details. The most serious are first."
      />

      {warningsState.status === 'ready' && (
        <WarningList warnings={warningsState.warnings} />
      )}
    </section>
  )
}
