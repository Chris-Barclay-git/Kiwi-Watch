import { describe, it, expect } from 'vitest'
import {
  NORTH_ISLAND,
  NZ_ISLANDS,
  SOUTH_ISLAND,
  STEWART_ISLAND,
} from '../data/nzOutline'
import type { LatLng } from '../data/nzOutline'
import { projectToMapClamped } from '../lib/projection'
import { isPointInPolygon } from '../lib/warningsAtPoint'

// Is this real-world spot inside the island's shape on our map?
function isOnIsland([latitude, longitude]: LatLng, island: LatLng[]): boolean {
  return isPointInPolygon(
    projectToMapClamped(latitude, longitude),
    island.map(([lat, lng]) => projectToMapClamped(lat, lng)),
  )
}

describe('nzOutline', () => {
  it.each<{ place: string; spot: LatLng; island: LatLng[] }>([
    // Arrange
    { place: 'Taupo', spot: [-38.69, 176.08], island: NORTH_ISLAND },
    { place: 'Hamilton', spot: [-37.79, 175.28], island: NORTH_ISLAND },
    { place: 'Akaroa', spot: [-43.75, 172.9], island: SOUTH_ISLAND },
    { place: 'Queenstown', spot: [-45.03, 168.66], island: SOUTH_ISLAND },
    { place: 'Ashburton', spot: [-43.9, 171.75], island: SOUTH_ISLAND },
    { place: 'Mount Anglem', spot: [-46.74, 167.91], island: STEWART_ISLAND },
  ])('has $place on land', ({ spot, island }) => {
    // Act
    const result = isOnIsland(spot, island)

    // Assert
    expect(result).toBe(true)
  })

  it.each<{ place: string; spot: LatLng }>([
    // Arrange
    { place: 'Cook Strait', spot: [-41.2, 174.5] },
    { place: 'Hawke Bay', spot: [-39.35, 177.5] },
    { place: 'Pegasus Bay', spot: [-43.35, 173.0] },
    { place: 'Canterbury Bight', spot: [-44.2, 172.2] },
    { place: 'Foveaux Strait', spot: [-46.65, 168.15] },
  ])('has $place in the sea', ({ spot }) => {
    // Act
    const isOnAnyIsland = NZ_ISLANDS.some((island) => isOnIsland(spot, island))

    // Assert
    expect(isOnAnyIsland).toBe(false)
  })
})
