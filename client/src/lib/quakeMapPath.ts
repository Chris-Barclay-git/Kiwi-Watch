// The name used in the address for a quake picked on the Quakes tab: /?quake=...
export const QUAKE_PARAM = 'quake'

// The address of the map with one quake picked.
export function quakeMapPath(quakeId: string): string {
  return `/?${new URLSearchParams({ [QUAKE_PARAM]: quakeId })}`
}
