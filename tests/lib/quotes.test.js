import { test, expect } from 'vitest'
import { pickQuoteForDate } from '../../src/lib/quotes.js'

const pool = ['a', 'b', 'c', 'd']

test('same date returns the same quote', () => {
  expect(pickQuoteForDate('2026-12-02', pool)).toBe(pickQuoteForDate('2026-12-02', pool))
})
test('different dates can return different quotes', () => {
  const results = new Set(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'].map((d) => pickQuoteForDate(d, pool)))
  expect(results.size).toBeGreaterThan(1)
})
