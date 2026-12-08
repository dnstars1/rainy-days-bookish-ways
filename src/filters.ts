/** Shared dashboard filter vocabulary and adapters for existing JSON schemas. */
export type YearSelection = 'All years' | `${number}`
export type PlatformSelection = 'All platforms' | 'Libby' | 'BorrowBox'

export interface DashboardFilters {
  year: YearSelection
  platform: PlatformSelection
}

export type MonthlyCountKey = 'total' | 'libby' | 'borrowbox'
export type CoverageStatus = 'complete' | 'partial' | 'unavailable'

/** Shape of a monthly row in the validated G4.1 JSON. */
export interface MonthlyLoan {
  year: number
  month: number
  year_month: string
  total: number
  libby: number
  borrowbox: number
  coverage: Record<MonthlyCountKey, CoverageStatus>
}

export interface MonthlyObservation {
  count: number
  coverage: CoverageStatus
}

/** Plot 3 uses the lower-case all-years key. */
export function authorYearKey(year: YearSelection): 'all' | `${number}` {
  return year === 'All years' ? 'all' : year
}

/** Plots 7 and 8 use the compact All key. */
export function compactYearKey(year: YearSelection): 'All' | `${number}` {
  return year === 'All years' ? 'All' : year
}

export function compactPlatformKey(platform: PlatformSelection): 'All' | 'Libby' | 'BorrowBox' {
  return platform === 'All platforms' ? 'All' : platform
}

/** Plots 1 and 2 use lower-case numeric field names. */
export function monthlyCountKey(platform: PlatformSelection): MonthlyCountKey {
  switch (platform) {
    case 'All platforms': return 'total'
    case 'Libby': return 'libby'
    case 'BorrowBox': return 'borrowbox'
  }
}

/** Preserve recorded counts and coverage separately; never infer coverage from zero. */
export function monthlyObservation(row: MonthlyLoan, platform: PlatformSelection): MonthlyObservation {
  const key = monthlyCountKey(platform)
  return { count: row[key], coverage: row.coverage[key] }
}
