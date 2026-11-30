import { XMLParser } from 'fast-xml-parser'
import type { EmergencyAlert } from '../types/emergencyAlert'
import { fetchWithTimeout } from './fetchWithTimeout'

const FEED_URL = 'https://alerthub.civildefence.govt.nz/rss/pwp'
const CIVIL_DEFENCE_URL = 'https://www.civildefence.govt.nz'

// The feed can hold one alert or many, so "item" is always read as a list.
const parser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false, // keep everything as plain text
  isArray: (tagName) => tagName === 'item',
})

interface FeedItem {
  guid?: string
  title?: string
  description?: string
  link?: string
  pubDate?: string
}

interface Feed {
  rss?: { channel?: { item?: FeedItem[] } }
}

// We only send people to Civil Defence's own site.
function safeLink(link: string | undefined): string {
  if (!link || !URL.canParse(link)) return CIVIL_DEFENCE_URL

  const { protocol, hostname } = new URL(link)
  const isCivilDefence =
    hostname === 'civildefence.govt.nz' ||
    hostname.endsWith('.civildefence.govt.nz')
  return protocol === 'https:' && isCivilDefence ? link : CIVIL_DEFENCE_URL
}

function itemToAlert(item: FeedItem): EmergencyAlert {
  return {
    id: item.guid ?? item.link ?? `${item.title} ${item.pubDate}`,
    // An alert we can't read properly must still be noticed.
    title: item.title?.trim() || 'Emergency Mobile Alert',
    description: item.description?.trim() ?? '',
    link: safeLink(item.link),
    publishedAt: item.pubDate ?? '',
  }
}

// Asks Civil Defence for the current or recent Emergency Mobile Alerts.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchEmergencyAlerts(
  fetchFunction: typeof fetch = fetchWithTimeout,
): Promise<EmergencyAlert[]> {
  const response = await fetchFunction(FEED_URL)

  if (!response.ok) {
    throw new Error(`Civil Defence responded with status ${response.status}`)
  }

  const feed = parser.parse(await response.text()) as Feed
  const channel = feed.rss?.channel

  // Not a feed (e.g. a "back soon" page). This must not look like "no alerts".
  if (!channel) throw new Error('Civil Defence sent something that is not a feed')

  return (channel.item ?? []).map(itemToAlert)
}
