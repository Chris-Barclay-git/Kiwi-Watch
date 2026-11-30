import type { SatellitePurpose } from '../types/satellite'
import { parseCsv } from './parseCsv'

export interface PurposeSource {
  purpose: SatellitePurpose
  getOrbits: () => Promise<string>
}

// Finds out what satellites are for, from the smaller groups they belong to.
// It's nice to know but not essential, so a failure only stops us asking for more
// (which is CelesTrak's rule) and we use what we have.
export async function findPurposes(
  sources: PurposeSource[],
): Promise<Map<string, SatellitePurpose>> {
  const purposes = new Map<string, SatellitePurpose>()

  try {
    for (const { purpose, getOrbits } of sources) {
      for (const { NORAD_CAT_ID } of parseCsv(await getOrbits())) {
        // A satellite in two groups counts as the first one.
        if (!purposes.has(NORAD_CAT_ID)) purposes.set(NORAD_CAT_ID, purpose)
      }
    }
  } catch (error) {
    console.error('Could not get what some satellites are for', error)
  }

  return purposes
}
