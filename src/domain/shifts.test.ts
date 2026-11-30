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
const noFilters: Filters = { valid: false, notValid: false, novice: false }
const day = (y: number, m: number, d: number) => new Date(y, m - 1, d)

describe('shiftStatus', () => {
  it('aucune inscription : non validée', () => {
    expect(shiftStatus([])).toMatchObject({ count: 0, isValidated: false, needsBinome: false })
  })
  it('un·e seul·e confirmé·e : non validée', () => {
    expect(shiftStatus([confirmed])).toMatchObject({ count: 1, isValidated: false })
  })
  it('un·e novice seul·e : binôme nécessaire', () => {
    expect(shiftStatus([novice])).toMatchObject({ isValidated: false, needsBinome: true })
  })
  it('deux novices : ne valident pas', () => {
    expect(shiftStatus([novice, novice])).toMatchObject({ isValidated: false, needsBinome: true })
  })
  it('novice + confirmé·e : validée, pas de binôme à trouver', () => {
    expect(shiftStatus([novice, confirmed])).toMatchObject({
      isValidated: true,
      needsBinome: false,
    })
  })
  it('deux confirmé·es : validée', () => {
    expect(shiftStatus([confirmed, confirmed]).isValidated).toBe(true)
  })
})

describe('matchesFilters', () => {
  const validated = shiftStatus([novice, confirmed])
  const onlyNovices = shiftStatus([novice, novice])
  const empty = shiftStatus([])

  it('sans filtre, tout passe', () => {
    for (const s of [validated, onlyNovices, empty]) expect(matchesFilters(s, noFilters)).toBe(true)
  })
  it('valid / notValid / novice seuls', () => {
    expect(matchesFilters(empty, { ...noFilters, valid: true })).toBe(false)
    expect(matchesFilters(validated, { ...noFilters, valid: true })).toBe(true)
    expect(matchesFilters(validated, { ...noFilters, notValid: true })).toBe(false)
    expect(matchesFilters(empty, { ...noFilters, notValid: true })).toBe(true)
    expect(matchesFilters(empty, { ...noFilters, novice: true })).toBe(false)
    expect(matchesFilters(onlyNovices, { ...noFilters, novice: true })).toBe(true)
  })
  it('les filtres se combinent en ET', () => {
    const both = { ...noFilters, valid: true, novice: true }
    expect(matchesFilters(validated, both)).toBe(true) // validée avec une novice
    expect(matchesFilters(onlyNovices, both)).toBe(false) // novice mais non validée
    expect(matchesFilters(shiftStatus([confirmed, confirmed]), both)).toBe(false)
    expect(matchesFilters(validated, { ...noFilters, valid: true, notValid: true })).toBe(false)
  })
})

describe('mergeShifts', () => {
  const today = day(2026, 11, 16)
  const auto = (date: string): Shift => ({ id: date, date, label: 'Auto', auto: true })
  const extra = [{ id: 'x1', date: '2026-11-17', label: 'Spéciale' }]
  const defaults = [auto('2026-11-18'), auto('2026-11-10'), auto('2026-11-16')]

  it('fusionne, trie par date et masque le passé', () => {
    const merged = mergeShifts(defaults, extra, today, false)
    expect(merged.map((s) => s.date)).toEqual(['2026-11-16', '2026-11-17', '2026-11-18'])
    expect(merged[1]).toMatchObject({ id: 'x1', auto: false })
  })
  it('showPast conserve le passé', () => {
    expect(mergeShifts(defaults, extra, today, true).map((s) => s.date)).toEqual([
      '2026-11-10',
      '2026-11-16',
      '2026-11-17',
      '2026-11-18',
    ])
  })
})

describe('generateDefaultShifts', () => {
  it('reproduit à l’identique l’ancien générateur (golden)', () => {
    for (const c of golden) {
      const [y, m, d] = c.today as [number, number, number]
      expect(generateDefaultShifts(day(y, m, d), c.minFutureCount)).toEqual(c.shifts)
    }
  })

  const shifts = generateDefaultShifts(day(2026, 10, 23), 10)
  const key = toKey(day(2026, 10, 23))

  it('le vendredi « bébés » commence le 23/10/2026 inclus', () => {
    const fridays = shifts.filter((s) => s.label.startsWith('Café'))
    expect(fridays[0]?.date).toBe('2026-10-23')
    expect(generateDefaultShifts(day(2026, 10, 22), 10).some((s) => s.date === '2026-10-16')).toBe(
      false,
    )
  })
  it('fenêtre passée de 60 jours, aujourd’hui exclu du passé et inclus dans le futur', () => {
    const past = shifts.filter((s) => s.date < key)
    expect(past.every((s) => s.date >= '2026-08-24')).toBe(true)
    expect(shifts.filter((s) => s.date === key)).toHaveLength(1)
  })
  it('génère au moins minFutureCount permanences futures', () => {
    expect(shifts.filter((s) => s.date >= key).length).toBeGreaterThanOrEqual(10)
  })
})
