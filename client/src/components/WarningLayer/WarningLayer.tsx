import type { MouseEvent } from 'react'
import { compareWorstFirst } from '../../lib/compareWarnings'
import { polygonToPath } from '../../lib/polygonToPath'
import type { Warning } from '../../types/warning'
import styles from './WarningLayer.module.css'

interface WarningLayerProps {
  warnings: Warning[]
  pickedWarningId: string | null // the warning to make stand out, or null for none
  clipId: string // the id of a clip shape that cuts the colour to the land
  onSelectArea: (event: MouseEvent<SVGPathElement>) => void // called when an area is clicked
}

// Colours in the areas covered by weather warnings, inside the map's SVG.
export function WarningLayer({
  warnings,
  pickedWarningId,
  clipId,
  onSelectArea,
}: WarningLayerProps) {
  // The last one drawn sits on top: the worst, unless a warning has been picked.
  const warningsInDrawOrder = [...warnings].sort((a, b) => {
    if (a.id === pickedWarningId) return 1
    if (b.id === pickedWarningId) return -1
    return compareWorstFirst(b, a)
  })

  function areaClass(warning: Warning): string {
    const classes = [styles.area, styles[warning.level]]
    if (warning.id === pickedWarningId) classes.push(styles.picked)
    return classes.join(' ')
  }

  return (
    <g
      className={styles.layer}
      clipPath={`url(#${clipId})`}
      role="group"
      aria-label="Weather warnings"
    >
      {/* One warning can cover several areas, so each shape gets its own path. */}
      {warningsInDrawOrder.flatMap((warning) =>
        warning.polygons.map((polygon, index) => (
          <path
            key={`${warning.id}-${index}`}
            className={areaClass(warning)}
            d={polygonToPath(polygon)}
            onClick={onSelectArea}
          >
            <title>{`${warning.headline}: ${warning.areaDescription}`}</title>
          </path>
        )),
      )}
    </g>
  )
}
