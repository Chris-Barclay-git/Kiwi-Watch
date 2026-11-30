// One Emergency Mobile Alert, as our server sends it.
export interface EmergencyAlert {
  id: string
  title: string
  description: string
  link: string // the official page about it
  publishedAt: string // as the feed writes it
}
