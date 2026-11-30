import { LAYERS } from '../../data/layers'
import type { LayerId } from '../../data/layers'
import type { LayerSettings } from '../../lib/layerSettings'
import styles from './LayerBar.module.css'

interface LayerBarProps {
  layers: LayerSettings
  onToggle: (id: LayerId) => void
}

// The row of switches above the map. Each one shows or hides a kind of information.
export function LayerBar({ layers, onToggle }: LayerBarProps) {
  return (
    <div className={styles.bar} role="group" aria-label="Show on the map">
      {LAYERS.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={layers[id] ? `${styles.switch} ${styles.on}` : styles.switch}
          aria-pressed={layers[id]}
          onClick={() => onToggle(id)}
        >
          {/* The tick means you don't have to rely on colour. */}
          <span aria-hidden="true">{layers[id] ? '✓' : '+'}</span> {label}
        </button>
      ))}
    </div>
  )
}
