import { describe, expect, it } from 'vitest'
import { getTides } from '../lib/getTides'
import type { PortSource } from '../lib/getTides'
import type { Port, Tide } from '../types/tide'

const NOW = Date.parse('2026-11-30T00:00:00Z')

function hoursFromNow(hours: number): string {
  return new Date(NOW + hours * 60 * 60_000).toISOString()
}

const BLUFF: Port = {
  id: 'bluff',
  name: 'Bluff',
  island: 'South Island',
  latitude: -46.6,
  longitude: 168.35,
}

function buildSource(tides: Tide[]): PortSource {
  return { port: BLUFF, getPortTides: async () => tides }
}

const BROKEN_SOURCE: PortSource = {
  port: BLUFF,
  getPortTides: async () => {
    throw new Error('LINZ is down')
  },
}

describe('getTides', () => {
  it('keeps only the tides around now', async () => {
    // Arrange
    const tides = [-14, -6, 6, 47, 49].map((hours): Tide => ({
      time: hoursFromNow(hours),
      height: 1,
      kind: 'high',
    }))

    // Act
    const result = await getTides([buildSource(tides)], NOW)

    // Assert
    expect(result.ports[0].tides.map((tide) => tide.time)).toEqual([
      hoursFromNow(-6),
      hoursFromNow(6),
      hoursFromNow(47),
    ])
  })

  it('keeps the other ports when one fails', async () => {
    // Arrange
    const sources = [BROKEN_SOURCE, buildSource([])]

    // Act
    const result = await getTides(sources, NOW)

    // Assert
    expect(result.ports).toHaveLength(1)
    expect(result.failedCount).toBe(1)
  })

  it('throws an error when every port fails', async () => {
    // Arrange
    const sources = [BROKEN_SOURCE, BROKEN_SOURCE]

    // Act
    const act = () => getTides(sources, NOW)

    // Assert
    await expect(act()).rejects.toThrow('LINZ is down')
  })
})
