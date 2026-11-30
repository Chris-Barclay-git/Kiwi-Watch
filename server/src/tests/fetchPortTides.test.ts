import { describe, expect, it } from 'vitest'
import { fetchPortTides } from '../lib/fetchPortTides'
import type { Port } from '../types/tide'

const TAURANGA: Port = {
  id: 'tauranga',
  name: 'Tauranga',
  island: 'North Island',
  latitude: -37.65,
  longitude: 176.183,
}

// The top of LINZ's real Tauranga file, and two of its real rows.
const CSV_2026 = `﻿073,Tauranga,37°39'S,176°11'E
Based on constituent set with reference date:,01-Jan-2016
Local Std or Daylight Time,Tidal heights in metres.
29,Su,11,2026,05:13,0.1,11:43,2.0,17:51,0.2,,
30,Mo,11,2026,00:04,1.9,06:06,0.2,12:37,2.0,18:47,0.3
`
const CSV_2027 = `073,Tauranga,37°39'S,176°11'E
1,Fr,1,2027,02:00,0.2,08:00,1.9,14:00,0.3,20:00,1.8
`

function makeFakeFetch(requestedUrls: string[] = []): typeof fetch {
  return (async (url: string) => {
    requestedUrls.push(url)
    return new Response(url.includes('2027') ? CSV_2027 : CSV_2026)
  }) as typeof fetch
}

const NOVEMBER = () => Date.parse('2026-11-30T00:00:00Z')
const LATE_DECEMBER = () => Date.parse('2026-12-25T00:00:00Z')

describe('fetchPortTides', () => {
  it('reads the times as New Zealand time, and works out high from low', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch()

    // Act
    const tides = await fetchPortTides(TAURANGA, fakeFetch, NOVEMBER)

    // Assert
    expect(tides).toEqual([
      { time: '2026-11-28T16:13:00.000Z', height: 0.1, kind: 'low' },
      { time: '2026-11-28T22:43:00.000Z', height: 2, kind: 'high' },
      { time: '2026-11-29T04:51:00.000Z', height: 0.2, kind: 'low' },
      { time: '2026-11-29T11:04:00.000Z', height: 1.9, kind: 'high' },
      { time: '2026-11-29T17:06:00.000Z', height: 0.2, kind: 'low' },
      { time: '2026-11-29T23:37:00.000Z', height: 2, kind: 'high' },
      { time: '2026-11-30T05:47:00.000Z', height: 0.3, kind: 'low' },
    ])
  })

  it('asks for only this year most of the time', async () => {
    // Arrange
    const requestedUrls: string[] = []

    // Act
    await fetchPortTides(TAURANGA, makeFakeFetch(requestedUrls), NOVEMBER)

    // Assert
    expect(requestedUrls).toEqual([
      'https://static.charts.linz.govt.nz/tide-tables/maj-ports/csv/Tauranga%202026.csv',
    ])
  })

  it('also asks for next year when it is nearly here', async () => {
    // Arrange
    const requestedUrls: string[] = []

    // Act
    const tides = await fetchPortTides(
      TAURANGA,
      makeFakeFetch(requestedUrls),
      LATE_DECEMBER,
    )

    // Assert
    expect(requestedUrls).toHaveLength(2)
    expect(tides.at(-1)?.time).toBe('2027-01-01T07:00:00.000Z')
  })

  it.each([
    { name: 'LINZ fails', body: 'Busy', status: 503, error: 'status 503' },
    { name: 'it is not a tide file', body: '<p>Hi</p>', status: 200, error: 'no tides' },
  ])('throws an error when $name', async ({ body, status, error }) => {
    // Arrange
    const fakeFetch = (async () =>
      new Response(body, { status })) as typeof fetch

    // Act
    const act = () => fetchPortTides(TAURANGA, fakeFetch, NOVEMBER)

    // Assert
    await expect(act()).rejects.toThrow(error)
  })
})
