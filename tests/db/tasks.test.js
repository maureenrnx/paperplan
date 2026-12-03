import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import { createTask, listTasks, createMilestone, listMilestones } from '../../electron/ipc/tasksIpc.js'

let db
beforeEach(() => {
  db = openDb(':memory:')
})

test('listTasks({phase}) filters by phase', () => {
  createTask(db, { titre: 'Lire article X', phase: 'Fiche de lecture', priorite: 'moyenne' })
  createTask(db, { titre: 'Écrire intro', phase: 'Rédaction', priorite: 'haute' })
  const redaction = listTasks(db, { phase: 'Rédaction' })
  expect(redaction).toHaveLength(1)
  expect(redaction[0].titre).toBe('Écrire intro')
})

test('listTasks({priorite}) filters by priority', () => {
  createTask(db, { titre: 'A', phase: 'Recherche', priorite: 'basse' })
  createTask(db, { titre: 'B', phase: 'Recherche', priorite: 'haute' })
  const haute = listTasks(db, { priorite: 'haute' })
  expect(haute).toHaveLength(1)
  expect(haute[0].titre).toBe('B')
})

test('listMilestones(yearMonth) returns only that month milestones', () => {
  createMilestone(db, { titre: 'Fiche de lecture', date: '2026-12-31', type: 'deadline' })
  createMilestone(db, { titre: 'Rendu article', date: '2027-06-30', type: 'deadline' })
  const december = listMilestones(db, '2026-12')
  expect(december).toHaveLength(1)
  expect(december[0].titre).toBe('Fiche de lecture')
})
