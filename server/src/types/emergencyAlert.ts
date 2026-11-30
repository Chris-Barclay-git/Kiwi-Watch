// One Emergency Mobile Alert, as our app sees it.
// This matches the EmergencyAlert type in the client.
export interface EmergencyAlert {
  id: string
  title: string
  description: string
  link: string // the official page about it
  publishedAt: string // as the feed writes it
}
