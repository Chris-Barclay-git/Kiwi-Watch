import { describe, expect, it } from 'vitest'
import { placePorts } from '../lib/placePorts'
import { projectToMap } from '../lib/projection'
import type { PortTides } from '../types/tide'

const NOW = new Date('2026-11-30T00:00:00Z')

function buildPort(tideTime: string): PortTides {
  return {
    id: 'bluff',
    name: 'Bluff',
    island: 'South Island',
    latitude: -46.6,
    longitude: 168.35,
    tides: [{ time: tideTime, height: 2, kind: 'high' }],
  }
}

describe('placePorts', () => {
  it('puts a port exactly where it is', () => {
    // Arrange
    const port = buildPort('2026-11-30T06:00:00Z')

    // Act
    const [placed] = placePorts([port], NOW)

    // Assert
    expect(placed.position).toEqual(projectToMap(-46.6, 168.35))
    expect(placed.now.direction).toBe('rising')
  })

  it('leaves out a port whose tides have run out', () => {
    // Arrange
    const port = buildPort('2026-11-29T06:00:00Z')

    // Act
    const result = placePorts([port], NOW)

    // Assert
    expect(result).toEqual([])
  })
})
