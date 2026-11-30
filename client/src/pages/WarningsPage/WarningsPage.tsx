import { VolcanoAlertList } from '../../components/VolcanoAlertList/VolcanoAlertList'
import { VolcanoStatus } from '../../components/VolcanoStatus/VolcanoStatus'
import { MapNote } from '../../components/MapNote/MapNote'
import { WarningList } from '../../components/WarningList/WarningList'
import { WarningStatus } from '../../components/WarningStatus/WarningStatus'
import { useEmergencyAlerts } from '../../hooks/useEmergencyAlerts'
import { useVolcanoes } from '../../hooks/useVolcanoes'
import { useWarnings } from '../../hooks/useWarnings'
import { emergencyAlertsMessage } from '../../lib/emergencyAlertsMessage'
import styles from './WarningsPage.module.css'

// Every current warning of every kind, for anyone who can't (or doesn't want to) use the map.
export function WarningsPage() {
  const emergencyState = useEmergencyAlerts()
  const warningsState = useWarnings()
  const volcanoesState = useVolcanoes()

  return (
    <section className={styles.card} aria-labelledby="warnings-heading">
      <h2 id="warnings-heading" className={styles.title}>
        All warnings
      </h2>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Emergency and tsunami alerts</h3>
        <MapNote>{emergencyAlertsMessage(emergencyState)}</MapNote>
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Weather</h3>
        <WarningStatus
          state={warningsState}
          hint="Pick a warning for details. The most serious are first."
        />
        {warningsState.status === 'ready' && (
          <WarningList warnings={warningsState.warnings} />
        )}
      </section>

      <section className={styles.group}>
        <h3 className={styles.groupTitle}>Volcanoes</h3>
        <VolcanoStatus state={volcanoesState} showOffMap={false} />
        {volcanoesState.status === 'ready' && (
          <VolcanoAlertList volcanoes={volcanoesState.data} />
        )}
      </section>
    </section>
  )
}
