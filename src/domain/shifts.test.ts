import { describe, expect, it } from 'vitest'
import { toKey } from './dates'
import golden from './shifts.golden.json'
import { generateDefaultShifts, matchesFilters, mergeShifts, shiftStatus } from './shifts'
import type { Filters, Shift, Signup } from './types'

const signup = (isNovice: boolean): Signup => ({
  id: crypto.randomUUID(),
  firstName: 'Camille',
  isNovice,
  withChild: false,
})
const novice = signup(true)
const confirmed = signup(false)
const noFilters: Filters = { valid: false, notValid: false, novice: false, blocked: false }
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d)

describe('shiftStatus', () => {
  it('no signups: not validated', () => {
    expect(shiftStatus([])).toMatchObject({ count: 0, isValidated: false, needsBinome: false })
  })
  it('a single confirmed volunteer: not validated', () => {
    expect(shiftStatus([confirmed])).toMatchObject({ count: 1, isValidated: false })
  })
  it('a single novice: needs a pairing', () => {
    expect(shiftStatus([novice])).toMatchObject({ isValidated: false, needsBinome: true })
  })
  it('two novices: do not validate', () => {
    expect(shiftStatus([novice, novice])).toMatchObject({ isValidated: false, needsBinome: true })
  })
  it('novice + confirmed: validated, no pairing needed', () => {
    expect(shiftStatus([novice, confirmed])).toMatchObject({
      isValidated: true,
      needsBinome: false,
    })
  })
  it('two confirmed: validated', () => {
    expect(shiftStatus([confirmed, confirmed]).isValidated).toBe(true)
  })
})

describe('matchesFilters', () => {
  it('blocked filter keeps only blocked shifts', () => {
    expect(matchesFilters(empty, { ...noFilters, blocked: true }, true)).toBe(true)
    expect(matchesFilters(empty, { ...noFilters, blocked: true }, false)).toBe(false)
  })

  const validated = shiftStatus([novice, confirmed])
  const onlyNovices = shiftStatus([novice, novice])
  const empty = shiftStatus([])

  it('no filter: everything passes', () => {
    for (const s of [validated, onlyNovices, empty]) expect(matchesFilters(s, noFilters)).toBe(true)
  })
  it('valid / notValid / novice alone', () => {
    expect(matchesFilters(empty, { ...noFilters, valid: true })).toBe(false)
    expect(matchesFilters(validated, { ...noFilters, valid: true })).toBe(true)
    expect(matchesFilters(validated, { ...noFilters, notValid: true })).toBe(false)
    expect(matchesFilters(empty, { ...noFilters, notValid: true })).toBe(true)
    expect(matchesFilters(empty, { ...noFilters, novice: true })).toBe(false)
    expect(matchesFilters(onlyNovices, { ...noFilters, novice: true })).toBe(true)
  })
  it('filters combine with AND', () => {
    const both = { ...noFilters, valid: true, novice: true }
    expect(matchesFilters(validated, both)).toBe(true) // validated, with a novice
    expect(matchesFilters(onlyNovices, both)).toBe(false) // has a novice but not validated
    expect(matchesFilters(shiftStatus([confirmed, confirmed]), both)).toBe(false)
    expect(matchesFilters(validated, { ...noFilters, valid: true, notValid: true })).toBe(false)
  })
})

describe('mergeShifts', () => {
  const today = day(2026, 11, 16)
  const auto = (date: string): Shift => ({ id: date, date, label: 'Auto', auto: true })
  const extra = [{ id: 'x1', date: '2026-11-17', label: 'Special' }]
  const defaults = [auto('2026-11-18'), auto('2026-11-10'), auto('2026-11-16')]

  it('merges, sorts by date and hides the past', () => {
    const merged = mergeShifts(defaults, extra, today, false)
    expect(merged.map((s) => s.date)).toEqual(['2026-11-16', '2026-11-17', '2026-11-18'])
    expect(merged[1]).toMatchObject({ id: 'x1', auto: false })
  })
  it('showPast keeps the past', () => {
    expect(mergeShifts(defaults, extra, today, true).map((s) => s.date)).toEqual([
      '2026-11-10',
      '2026-11-16',
      '2026-11-17',
      '2026-11-18',
    ])
  })
})

// The golden file is the OLD generator output; labels renamed on purpose since then.
const RENAMED_LABELS: Record<string, string> = { 'Mercredi matin': 'Mercredi après-midi' }

describe('generateDefaultShifts', () => {
  it('reproduces the old generator exactly (golden), up to renamed labels', () => {
    for (const c of golden) {
      const [y, m, d] = c.today as [number, number, number]
      const expected = c.shifts.map((s) => ({ ...s, label: RENAMED_LABELS[s.label] ?? s.label }))
      expect(generateDefaultShifts(day(y, m, d), c.minFutureCount)).toEqual(expected)
    }
  })
  it('labels Wednesday shifts "Mercredi après-midi"', () => {
    const wednesday = generateDefaultShifts(day(2026, 12, 4), 5).find(
      (s) => s.date === '2026-12-09',
    )
    expect(wednesday?.label).toBe('Mercredi après-midi')
  })

  const shifts = generateDefaultShifts(day(2026, 10, 23), 10)
  const key = toKey(day(2026, 10, 23))

  it('the Friday "bébés" café starts on 2026-10-23, included', () => {
    const fridays = shifts.filter((s) => s.label.startsWith('Café'))
    expect(fridays[0]?.date).toBe('2026-10-23')
    expect(generateDefaultShifts(day(2026, 10, 22), 10).some((s) => s.date === '2026-10-16')).toBe(
      false,
    )
  })
  it('60-day past window; today excluded from the past, included in the future', () => {
    const past = shifts.filter((s) => s.date < key)
    expect(past.every((s) => s.date >= '2026-08-24')).toBe(true)
    expect(shifts.filter((s) => s.date === key)).toHaveLength(1)
  })
  it('generates at least minFutureCount future shifts', () => {
    expect(shifts.filter((s) => s.date >= key).length).toBeGreaterThanOrEqual(10)
  })
})
