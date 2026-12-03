import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import {
  startPomodoroSession,
  endPomodoroSession,
  getTotalHoursByCategory,
} from '../../electron/ipc/pomodoroIpc.js'

let db
beforeEach(() => {
  db = openDb(':memory:')
})

test('endPomodoroSession with duree_min <= 0 throws', () => {
  const sessionId = startPomodoroSession(db, 'lecture')
  expect(() => endPomodoroSession(db, sessionId, 0)).toThrow(RangeError)
  expect(() => endPomodoroSession(db, sessionId, -5)).toThrow(RangeError)
})

test('getTotalHoursByCategory sums only completed sessions', () => {
  const s1 = startPomodoroSession(db, 'lecture')
  endPomodoroSession(db, s1, 25)
  const s2 = startPomodoroSession(db, 'redaction')
  endPomodoroSession(db, s2, 50)
  startPomodoroSession(db, 'lecture') // left incomplete, duree_min stays null

  const totals = getTotalHoursByCategory(db)
  expect(totals.lecture).toBeCloseTo(25 / 60)
  expect(totals.redaction).toBeCloseTo(50 / 60)
})
