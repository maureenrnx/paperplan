import { test, expect } from 'vitest'
import { formatCountdown } from '../../src/lib/time.js'

test('counts whole days remaining', () => {
  expect(formatCountdown('2026-12-05', '2026-12-02')).toEqual({ days: 3, label: expect.any(String) })
})
test('past deadline returns 0, not negative', () => {
  expect(formatCountdown('2026-12-01', '2026-12-02').days).toBe(0)
})
