import type { Warning } from '../types/warning'

// Leaves out warnings that have ended.
// If the end time is missing or can't be read, the warning stays:
// hiding a real warning is worse than showing an old one.
export function activeWarnings(warnings: Warning[], now: Date): Warning[] {
  return warnings.filter((warning) => {
    const endTime = new Date(warning.expires).getTime()
    return Number.isNaN(endTime) || endTime > now.getTime()
  })
}
