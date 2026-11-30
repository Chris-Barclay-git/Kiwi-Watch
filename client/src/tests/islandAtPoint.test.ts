import { describe, expect, it } from 'vitest'
import { islandAtPoint } from '../lib/islandAtPoint'
import { projectToMapClamped } from '../lib/projection'

describe('islandAtPoint', () => {
  // The volcano positions are GeoNet's own, so this checks they line up with our map.
  it.each([
    // Arrange
    { place: 'Ruapehu', lat: -39.281, lng: 175.563, island: 'North Island' },
    { place: 'Tongariro', lat: -39.133, lng: 175.642, island: 'North Island' },
    { place: 'Taranaki', lat: -39.298, lng: 174.061, island: 'North Island' },
    { place: 'Auckland', lat: -36.985, lng: 174.77, island: 'North Island' },
    { place: 'Northland', lat: -35.395, lng: 173.63, island: 'North Island' },
    { place: 'Whakaari', lat: -37.521, lng: 177.183, island: null },
    { place: 'Mayor Island', lat: -37.286, lng: 176.251, island: null },
    { place: 'Aoraki', lat: -43.595, lng: 170.142, island: 'South Island' },
    { place: 'Oban', lat: -46.92, lng: 168.0, island: 'Stewart Island' },
    { place: 'Cook Strait', lat: -41.2, lng: 174.5, island: null },
  ])('puts $place on $island', ({ lat, lng, island }) => {
    // Act
    const result = islandAtPoint(projectToMapClamped(lat, lng))

    // Assert
    expect(result).toBe(island)
  })
})
