// Fige la sortie de l'ANCIEN generateDefaultShifts (docs/legacy/index.html) pour quelques
// dates de référence. Le test src/domain/shifts.test.ts doit la reproduire à l'identique.
// Usage : node docs/tools/golden-shifts.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import vm from 'node:vm'

const html = readFileSync(new URL('../legacy/index.html', import.meta.url), 'utf8')
const start = html.indexOf('function pad(n)')
const end = html.indexOf('function formatDate(')
const legacy = html.slice(start, end)

const REFERENCE_DATES = [[2026, 10, 16], [2026, 10, 23], [2026, 11, 16]]
const MIN_FUTURE_COUNT = 44

const cases = REFERENCE_DATES.map(([y, m, d]) => {
  const now = new Date(y, m - 1, d, 15, 30)
  // `new Date()` sans argument renvoie la date de référence, comme `startOfToday()` l'attend.
  class FakeDate extends Date {
    constructor(...args) {
      super(...(args.length ? args : [now]))
    }
  }
  const ctx = vm.createContext({ Date: FakeDate })
  vm.runInContext(legacy, ctx)
  const shifts = vm.runInContext(`generateDefaultShifts(${MIN_FUTURE_COUNT})`, ctx)
  return { today: [y, m, d], minFutureCount: MIN_FUTURE_COUNT, shifts: JSON.parse(JSON.stringify(shifts)) }
})

writeFileSync(new URL('../../src/domain/shifts.golden.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n')
console.log(cases.map((c) => `${c.today.join('-')}: ${c.shifts.length} permanences`).join('\n'))
