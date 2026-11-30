import { toKey } from './dates'
import type { Filters, Recurrence, Shift, ShiftStatus, Signup } from './types'

export const RECURRENCES: Recurrence[] = [
  { weekday: 3, label: 'Mercredi matin' },
  { weekday: 6, label: 'Samedi matin' },
  { weekday: 5, label: 'Café des (futur·es) bébés', startDate: '2026-10-23' },
]

const PAST_WINDOW_DAYS = 60
const SAFETY_LIMIT_DAYS = 20000

function shiftsOn(day: Date, recurrences: Recurrence[]): Shift[] {
  const key = toKey(day)
  return recurrences
    .filter((r) => r.weekday === day.getDay() && (!r.startDate || key >= r.startDate))
    .map((r) => ({ id: key, date: key, label: r.label, auto: true }))
}

/**
 * Permanences récurrentes : les 60 jours passés (aujourd'hui exclu), puis le futur
 * (aujourd'hui inclus) jusqu'à en avoir `minFutureCount`. `today` doit être à minuit.
 */
export function generateDefaultShifts(
  today: Date,
  minFutureCount: number,
  recurrences: Recurrence[] = RECURRENCES,
): Shift[] {
  const out: Shift[] = []

  const day = new Date(today)
  day.setDate(day.getDate() - PAST_WINDOW_DAYS)
  while (day < today) {
    out.push(...shiftsOn(day, recurrences))
    day.setDate(day.getDate() + 1)
  }

  const cursor = new Date(today)
  let futureCount = 0
  for (let i = 0; futureCount < minFutureCount && i < SAFETY_LIMIT_DAYS; i++) {
    const found = shiftsOn(cursor, recurrences)
    out.push(...found)
    futureCount += found.length
    cursor.setDate(cursor.getDate() + 1)
  }
  return out
}

/** Récurrentes + ajoutées à la main, triées par date ; le passé est masqué sauf `showPast`. */
export function mergeShifts(
  defaults: Shift[],
  extra: Omit<Shift, 'auto'>[],
  today: Date,
  showPast: boolean,
): Shift[] {
  const todayKey = toKey(today)
  return [...defaults, ...extra.map((s) => ({ ...s, auto: false }))]
    .filter((s) => showPast || s.date >= todayKey)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

export function shiftStatus(signups: Signup[]): ShiftStatus {
  const count = signups.length
  const hasNovice = signups.some((s) => s.isNovice)
  const hasConfirmed = signups.some((s) => !s.isNovice)
  return {
    count,
    hasNovice,
    hasConfirmed,
    isValidated: count >= 2 && hasConfirmed,
    needsBinome: hasNovice && !hasConfirmed,
  }
}

/** Les filtres actifs se combinent en ET. */
export function matchesFilters(status: ShiftStatus, filters: Filters): boolean {
  if (filters.valid && !status.isValidated) return false
  if (filters.notValid && status.isValidated) return false
  if (filters.novice && !status.hasNovice) return false
  return true
}
