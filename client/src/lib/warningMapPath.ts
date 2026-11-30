// The name used in the address for the picked warning: /?warning=...
export const WARNING_PARAM = 'warning'

// The address of the map with one warning picked.
// MetService ids can contain odd characters, so they are made safe for an address.
export function warningMapPath(warningId: string): string {
  return `/?${new URLSearchParams({ [WARNING_PARAM]: warningId })}`
}
