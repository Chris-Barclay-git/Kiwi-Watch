import { useRef } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { ISLANDS } from '../../data/islands'
import { islandAtPoint } from '../../lib/islandAtPoint'
import { MAP_HEIGHT, MAP_WIDTH } from '../../lib/projection'
import type { PlacedPort } from '../../lib/placePorts'
import type { PlacedVolcano } from '../../lib/placeVolcanoes'
import type { Point } from '../../lib/projection'
import type { Quake } from '../../types/quake'
import type { Warning } from '../../types/warning'
import { Island } from '../Island/Island'
import { QuakeDot } from '../QuakeDot/QuakeDot'
import { QuakeMarker } from '../QuakeMarker/QuakeMarker'
import { QuakePopup } from '../QuakePopup/QuakePopup'
import { TideMarker } from '../TideMarker/TideMarker'
import { TidePopup } from '../TidePopup/TidePopup'
import { VolcanoMarker } from '../VolcanoMarker/VolcanoMarker'
import { VolcanoPopup } from '../VolcanoPopup/VolcanoPopup'
import { WarningPopup } from '../WarningPopup/WarningPopup'
import styles from './NzMap.module.css'

interface NzMapProps {
  quakes: Quake[] // the quakes to draw as dots
  selectedQuake: Quake | null // the quake to mark on the map, or null for none
  onSelectQuake: (quakeId: string) => void
  warnings: Warning[] // the weather warnings to colour in
  pickedWarningId: string | null // the warning to make stand out, or null for none
  selectedWarnings: Warning[] // the warnings to show in the card (empty for none)
  volcanoes: PlacedVolcano[] // the volcanoes to draw, and where
  selectedVolcanoId: string | null
  onSelectVolcano: (volcanoId: string) => void
  ports: PlacedPort[] // the ports to draw tides for, and where
  selectedPortId: string | null
  onSelectPort: (portId: string) => void
  movingMarkers: ReactNode // ships, planes and things in orbit, as SVG
  movingCard: ReactNode // the card for whichever one of them is selected
  now: Date
  onSelectPoint: (point: Point) => void // called with the spot on the map that was clicked
  onClosePopup: () => void // closes whichever card is open
}

export function NzMap({
  quakes,
  selectedQuake,
  onSelectQuake,
  warnings,
  pickedWarningId,
  selectedWarnings,
  volcanoes,
  selectedVolcanoId,
  onSelectVolcano,
  ports,
  selectedPortId,
  onSelectPort,
  movingMarkers,
  movingCard,
  now,
  onSelectPoint,
  onClosePopup,
}: NzMapProps) {
  const selectedVolcano = volcanoes.find(
    ({ volcano }) => volcano.id === selectedVolcanoId,
  )

  const selectedPort = ports.find(({ port }) => port.id === selectedPortId)

  const svgRef = useRef<SVGSVGElement>(null)

  // Turns a click on the screen into a spot on the map's own 500 x 710 grid,
  // then tells the app which spot was clicked.
  function handleAreaClick(event: MouseEvent<SVGPathElement>) {
    const screenToMap = svgRef.current?.getScreenCTM()?.inverse()
    if (!screenToMap) {
      return
    }

    const mapPoint = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      screenToMap,
    )
    onSelectPoint({ x: mapPoint.x, y: mapPoint.y })
  }

  // The volcanoes on one island, or the ones out at sea (null).
  // Our list has the highest alert level first, so we draw it backwards:
  // the last one drawn sits on top.
  function drawVolcanoes(islandName: string | null) {
    return volcanoes
      .filter(({ position }) => islandAtPoint(position) === islandName)
      .reverse()
      .map(({ volcano, position }) => (
        <VolcanoMarker
          key={volcano.id}
          volcano={volcano}
          position={position}
          isSelected={volcano.id === selectedVolcanoId}
          onSelect={onSelectVolcano}
        />
      ))
  }

  // The ports on one island, so their markers hop with it.
  function drawPorts(islandName: string) {
    return ports
      .filter(({ port }) => port.island === islandName)
      .map((placedPort) => (
        <TideMarker
          key={placedPort.port.id}
          placedPort={placedPort}
          isSelected={placedPort.port.id === selectedPortId}
          onSelect={onSelectPort}
        />
      ))
  }

  return (
    <div className={styles.wrapper}>
      {/* The viewBox is the map's own coordinate system (the same 500 wide by 710 tall
          that projectToMap uses). The browser scales it to fit the screen. */}
      <svg
        ref={svgRef}
        className={styles.map}
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        role="group"
        aria-label="Map of New Zealand"
      >
        {/* Each island draws its own weather colours and volcanoes, so they hop with it. */}
        {ISLANDS.map((island) => (
          <Island
            key={island.name}
            name={island.name}
            path={island.path}
            warnings={warnings}
            pickedWarningId={pickedWarningId}
            onSelectArea={handleAreaClick}
          >
            {drawPorts(island.name)}
            {drawVolcanoes(island.name)}
          </Island>
        ))}

        {/* Volcanoes out at sea, like Whakaari/White Island */}
        {drawVolcanoes(null)}

        {/* Drawn biggest last, so it sits on top where they overlap */}
        {[...quakes]
          .sort((a, b) => a.magnitude - b.magnitude)
          .map((quake) => (
            <QuakeDot
              key={quake.id}
              quake={quake}
              isSelected={quake.id === selectedQuake?.id}
              onSelect={onSelectQuake}
            />
          ))}

        {movingMarkers}

        {/* Drawn last so it sits on top of everything.
            The key restarts the pulse each time a different quake is picked. */}
        {selectedQuake && (
          <QuakeMarker key={selectedQuake.id} quake={selectedQuake} />
        )}
      </svg>

      {/* The info cards sit on top of the map, pointing at their spot. */}
      {selectedQuake && (
        <QuakePopup
          key={selectedQuake.id}
          quake={selectedQuake}
          now={now}
          onClose={onClosePopup}
        />
      )}

      {selectedVolcano && (
        <VolcanoPopup
          key={selectedVolcano.volcano.id}
          volcano={selectedVolcano.volcano}
          position={selectedVolcano.position}
          onClose={onClosePopup}
        />
      )}

      {selectedPort && (
        <TidePopup
          key={selectedPort.port.id}
          placedPort={selectedPort}
          onClose={onClosePopup}
        />
      )}

      {movingCard}

      {/* The key changes when the set of warnings changes, so the card pops in again. */}
      {selectedWarnings.length > 0 && (
        <WarningPopup
          key={selectedWarnings.map((warning) => warning.id).join('|')}
          warnings={selectedWarnings}
          onClose={onClosePopup}
        />
      )}
    </div>
  )
}
