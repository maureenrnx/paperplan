import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import {
  listSections,
  createSection,
  deleteSection,
  updateSectionStatus,
  updateSectionWordCount,
  updateSectionTarget,
  updateSectionName,
  updateSectionDocumentType,
} from '../../electron/ipc/sectionsIpc.js'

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

test('updateSectionTarget persists the new word objective', () => {
  const [first] = listSections(db)
  updateSectionTarget(db, first.id, 2000)
  const updated = listSections(db).find((s) => s.id === first.id)
  expect(updated.mots_objectif).toBe(2000)
})

test('seeded sections default to document_type article', () => {
  const sections = listSections(db)
  expect(sections.every((s) => s.document_type === 'article')).toBe(true)
})

test('createSection adds a new section with a custom name and document type', () => {
  const id = createSection(db, { nom: 'Annexes', document_type: 'fiche_lecture' })
  const sections = listSections(db)
  expect(sections).toHaveLength(7)
  const created = sections.find((s) => s.id === id)
  expect(created.nom).toBe('Annexes')
  expect(created.document_type).toBe('fiche_lecture')
  expect(created.statut).toBe('a_commencer')
})

test('deleteSection removes the section', () => {
  const id = createSection(db, { nom: 'À supprimer', document_type: 'article' })
  deleteSection(db, id)
  const sections = listSections(db)
  expect(sections.find((s) => s.id === id)).toBeUndefined()
  expect(sections).toHaveLength(6)
})

test('updateSectionName renames the section', () => {
  const [first] = listSections(db)
  updateSectionName(db, first.id, 'Intro (renommée)')
  const updated = listSections(db).find((s) => s.id === first.id)
  expect(updated.nom).toBe('Intro (renommée)')
})

test('updateSectionDocumentType changes the tag', () => {
  const [first] = listSections(db)
  updateSectionDocumentType(db, first.id, 'fiche_lecture')
  const updated = listSections(db).find((s) => s.id === first.id)
  expect(updated.document_type).toBe('fiche_lecture')
})
