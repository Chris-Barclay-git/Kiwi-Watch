import { describe, expect, it } from 'vitest'
import { fetchEmergencyAlerts } from '../lib/fetchEmergencyAlerts'

// The real feed's outer part. The items are made up: the feed was empty when this was written.
function makeFeedXml(items: string): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>New Zealand Emergency Mobile Alert feed</title>
    <link>https://alerthub.civildefence.govt.nz/rss/pwp</link>
    ${items}
  </channel>
</rss>`
}

function makeFakeFetch(body: string, status = 200): typeof fetch {
  return (async () => new Response(body, { status })) as typeof fetch
}

const TSUNAMI_LINK = 'https://alerthub.civildefence.govt.nz/alert/1'
const TSUNAMI_ITEM = `<item>
<guid>alert-1</guid>
<title>Tsunami warning</title>
<description>Move inland or to higher ground.</description>
<link>${TSUNAMI_LINK}</link>
<pubDate>Mon, 30 Nov 2026 00:00:00 GMT</pubDate>
</item>`

describe('fetchEmergencyAlerts', () => {
  it('returns an empty list when the feed has no alerts', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(makeFeedXml(''))

    // Act
    const alerts = await fetchEmergencyAlerts(fakeFetch)

    // Assert
    expect(alerts).toEqual([])
  })

  it('returns the alerts in our shape', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(makeFeedXml(TSUNAMI_ITEM))

    // Act
    const alerts = await fetchEmergencyAlerts(fakeFetch)

    // Assert
    expect(alerts).toEqual([
      {
        id: 'alert-1',
        title: 'Tsunami warning',
        description: 'Move inland or to higher ground.',
        link: TSUNAMI_LINK,
        publishedAt: 'Mon, 30 Nov 2026 00:00:00 GMT',
      },
    ])
  })

  it('still shows an alert with parts missing', async () => {
    // Arrange
    const fakeFetch = makeFakeFetch(
      makeFeedXml('<item><pubDate>today</pubDate></item>'),
    )

    // Act
    const [alert] = await fetchEmergencyAlerts(fakeFetch)

    // Assert
    expect(alert.title).toBe('Emergency Mobile Alert')
  })

  it.each([
    'https://example.com/fake',
    'http://www.civildefence.govt.nz/not-secure',
    'https://civildefence.govt.nz.example.com',
    'not a link',
  ])('swaps the link %s for the official site', async (link) => {
    // Arrange
    const fakeFetch = makeFakeFetch(
      makeFeedXml(TSUNAMI_ITEM.replace(TSUNAMI_LINK, link)),
    )

    // Act
    const [alert] = await fetchEmergencyAlerts(fakeFetch)

    // Assert
    expect(alert.link).toBe('https://www.civildefence.govt.nz')
  })

  it.each([
    { name: 'a failure status', body: '', status: 503, error: 'status 503' },
    {
      name: 'a web page instead of a feed',
      body: '<html><body>Back soon</body></html>',
      status: 200,
      error: 'not a feed',
    },
  ])('throws an error for $name', async ({ body, status, error }) => {
    // Arrange
    const fakeFetch = makeFakeFetch(body, status)

    // Act
    const act = () => fetchEmergencyAlerts(fakeFetch)

    // Assert
    await expect(act()).rejects.toThrow(error)
  })
})
