// One volcano and its alert level, as our app sees it.
// This matches the Volcano type in the client.
export interface Volcano {
  id: string
  name: string
  level: number // Volcanic Alert Level, 0 (quiet) to 5 (major eruption)
  activity: string // e.g. "Minor volcanic unrest."
  hazards: string // e.g. "Volcanic unrest hazards."
  latitude: number
  longitude: number
}
