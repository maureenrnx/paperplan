import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import { listSections, updateSectionStatus, updateSectionWordCount } from '../../electron/ipc/sectionsIpc.js'

let db
beforeEach(() => {
  db = openDb(':memory:')
})

test('listSections returns the 6 seeded IMRaD sections', () => {
  const sections = listSections(db)
  expect(sections).toHaveLength(6)
  expect(sections.map((s) => s.nom)).toContain('Introduction')
})

test('updateSectionStatus persists the new status', () => {
  const [first] = listSections(db)
  updateSectionStatus(db, first.id, 'En cours')
  const updated = listSections(db).find((s) => s.id === first.id)
  expect(updated.statut).toBe('En cours')
})

test('updateSectionWordCount persists the new word count', () => {
  const [first] = listSections(db)
  updateSectionWordCount(db, first.id, 450)
  const updated = listSections(db).find((s) => s.id === first.id)
  expect(updated.mots_actuels).toBe(450)
})
