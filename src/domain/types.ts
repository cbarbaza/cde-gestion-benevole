/** Une permanence : récurrente (calculée, `auto`) ou ajoutée à la main. `id` = date YYYY-MM-DD pour une récurrente. */
export interface Shift {
  id: string
  date: string
  label: string
  auto: boolean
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
  /** Validée : au moins 2 inscrits dont au moins 1 confirmé·e. */
  isValidated: boolean
  /** Des novices sans aucun·e confirmé·e. */
  needsBinome: boolean
}

export interface Filters {
  valid: boolean
  notValid: boolean
  novice: boolean
}

/** Règle de récurrence hebdomadaire ; `weekday` suit `Date.getDay()` (0 = dimanche). */
export interface Recurrence {
  weekday: number
  label: string
  /** Première date incluse, YYYY-MM-DD. */
  startDate?: string
}
