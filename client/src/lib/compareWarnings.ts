import type { Warning, WarningLevel } from '../types/warning'

// Higher means more serious.
const SEVERITY: Record<WarningLevel, number> = {
  yellow: 0,
  orange: 1,
  red: 2,
}

// For sorting warnings: the most serious comes first.
export function compareWorstFirst(
  a: Pick<Warning, 'level'>,
  b: Pick<Warning, 'level'>,
): number {
  return SEVERITY[b.level] - SEVERITY[a.level]
}
