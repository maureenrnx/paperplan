import { test, expect } from 'vitest'
import { formatCountdown, timerColor } from '../../src/lib/time.js'

test('counts whole days remaining', () => {
  expect(formatCountdown('2026-12-05', '2026-12-02')).toEqual({ days: 3, label: expect.any(String) })
})
test('past deadline returns 0, not negative', () => {
  expect(formatCountdown('2026-12-01', '2026-12-02').days).toBe(0)
})

test('green under 80% of target', () => {
  expect(timerColor(10, 60)).toBe('green')
})
test('orange between 80% and 100% of target', () => {
  expect(timerColor(50, 60)).toBe('orange')
})
test('red at or past target, including after overshoot', () => {
  expect(timerColor(60, 60)).toBe('red')
  expect(timerColor(120, 60)).toBe('red')
})
