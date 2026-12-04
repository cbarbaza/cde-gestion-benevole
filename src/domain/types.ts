/** A permanence: recurring (computed, `auto`) or added by hand. A recurring one has its date (YYYY-MM-DD) as `id`. */
export interface Shift {
  id: string
  date: string
  label: string
  auto: boolean
  /** Volunteer signups are closed (hand-added shifts only). */
  blocked?: boolean
}

export interface Signup {
  id: string
  firstName: string
  isNovice: boolean
  withChild: boolean
}

export interface ShiftStatus {
  count: number
  hasNovice: boolean
  hasConfirmed: boolean
  /** Validated: at least 2 signups, at least 1 of them confirmed (not a novice). */
  isValidated: boolean
  /** Has novices but no confirmed volunteer to pair them with. */
  needsBinome: boolean
}

export interface Filters {
  valid: boolean
  notValid: boolean
  novice: boolean
  blocked: boolean
}

/** Weekly recurrence rule; `weekday` follows `Date.getDay()` (0 = Sunday). */
export interface Recurrence {
  weekday: number
  label: string
  /** First date included, YYYY-MM-DD. */
  startDate?: string
}
