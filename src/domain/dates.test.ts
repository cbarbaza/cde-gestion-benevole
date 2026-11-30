import { expect, it } from 'vitest'
import { formatDate, monthLabel, toKey } from './dates'

it('toKey formate en date locale YYYY-MM-DD', () => {
  expect(toKey(new Date(2026, 0, 5))).toBe('2026-01-05')
})
it('formatDate et monthLabel : français, majuscule initiale', () => {
  expect(formatDate('2026-10-23')).toMatch(/^Ven\.? 23 oct/)
  expect(monthLabel('2026-10-23')).toBe('Octobre 2026')
})
