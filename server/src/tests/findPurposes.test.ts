import { describe, expect, it } from 'vitest'
import { findPurposes } from '../lib/findPurposes'
import type { PurposeSource } from '../lib/findPurposes'
import type { SatellitePurpose } from '../types/satellite'

function buildSource(purpose: SatellitePurpose, ids: string[]): PurposeSource {
  return {
    purpose,
    getOrbits: async () => ['NORAD_CAT_ID', ...ids].join('\n'),
  }
}

const BROKEN_SOURCE: PurposeSource = {
  purpose: 'science',
  getOrbits: async () => {
    throw new Error('CelesTrak responded with status 403')
  },
}

describe('findPurposes', () => {
  it('counts a satellite in two groups as the first', async () => {
    // Arrange
    const sources = [buildSource('weather', ['1']), buildSource('earth', ['1', '2'])]

    // Act
    const purposes = await findPurposes(sources)

    // Assert
    expect(purposes.get('1')).toBe('weather')
    expect(purposes.get('2')).toBe('earth')
  })

  it('stops after a failure, and keeps what it has', async () => {
    // Arrange
    const sources = [
      buildSource('weather', ['1']),
      BROKEN_SOURCE,
      buildSource('earth', ['2']),
    ]

    // Act
    const purposes = await findPurposes(sources)

    // Assert
    expect([...purposes.keys()]).toEqual(['1'])
  })
})
