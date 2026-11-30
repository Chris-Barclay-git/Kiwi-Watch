import { XMLParser } from 'fast-xml-parser'
import type { Warning, WarningsResult } from '../types/warning'
import { capToWarning } from './capToWarning'
import { fetchWithTimeout } from './fetchWithTimeout'

const METSERVICE_FEED_URL = 'https://alerts.metservice.com/cap/rss'
// We only follow links on MetService's own alerts site.
const ALERT_LINK_START = 'https://alerts.metservice.com/'

// The feed can hold one alert or many, so "item" is always read as a list.
const feedParser = new XMLParser({
  ignoreAttributes: true,
  parseTagValue: false,
  isArray: (tagName) => tagName === 'item',
})

interface FeedItem {
  link: string
}

interface Feed {
  rss?: { channel?: { item?: FeedItem[] } }
}

// Downloads a page as text. Stops with an error if MetService says something went wrong.
async function fetchText(
  url: string,
  fetchFunction: typeof fetch,
): Promise<string> {
  const response = await fetchFunction(url)

  if (!response.ok) {
    throw new Error(
      `MetService responded with status ${response.status} for ${url}`,
    )
  }

  return response.text()
}

// The feed is a list of alerts. Each one has a link to its full details.
function alertLinksFromFeed(feedXml: string): string[] {
  const feed = feedParser.parse(feedXml) as Feed
  const channel = feed.rss?.channel

  // Not a feed (e.g. a "back soon" page). This must not look like "no warnings".
  if (!channel) throw new Error('MetService sent something that is not a feed')

  return (channel.item ?? [])
    .map((item) => item.link)
    .filter((link) => link.startsWith(ALERT_LINK_START))
}

// Gets every current MetService alert and gives them back in our Warning shape.
// If some alerts fail, we still give back the others, and say how many are missing.
// `fetchFunction` defaults to the real fetch with a time limit. Tests pass in a fake one.
export async function fetchWarnings(
  fetchFunction: typeof fetch = fetchWithTimeout,
): Promise<WarningsResult> {
  const feedXml = await fetchText(METSERVICE_FEED_URL, fetchFunction)
  const links = alertLinksFromFeed(feedXml)

  // Download and read all the alerts at the same time rather than one after another.
  const results = await Promise.allSettled(
    links.map(async (link) => capToWarning(await fetchText(link, fetchFunction))),
  )

  const failures = results.filter((result) => result.status === 'rejected')
  for (const failure of failures) {
    console.error('Could not get a MetService alert', failure.reason)
  }

  // When every alert failed, we have nothing to show, so it's an error.
  if (failures.length > 0 && failures.length === results.length) {
    throw failures[0].reason
  }

  // Keep the ones that worked, and drop any that capToWarning says we shouldn't show.
  const warnings = results
    .map((result) => (result.status === 'fulfilled' ? result.value : null))
    .filter((warning): warning is Warning => warning !== null)

  return { warnings, failedCount: failures.length }
}
