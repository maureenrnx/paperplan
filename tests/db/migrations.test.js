import { test, expect } from 'vitest'
import Database from 'better-sqlite3'
import { runMigrations } from '../../electron/db/db.js'

test('adds document_type to an existing sections_imrad table missing it', () => {
  const db = new Database(':memory:')
  // Simulate a database created before document_type existed.
  db.exec(`CREATE TABLE sections_imrad (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nom TEXT NOT NULL,
    statut TEXT NOT NULL DEFAULT 'a_commencer'
  )`)
  db.prepare("INSERT INTO sections_imrad (nom, statut) VALUES ('Introduction', 'a_commencer')").run()

  runMigrations(db)

  const columns = db.prepare('PRAGMA table_info(sections_imrad)').all()
  expect(columns.some((c) => c.name === 'document_type')).toBe(true)

  const row = db.prepare('SELECT document_type FROM sections_imrad WHERE nom = ?').get('Introduction')
  expect(row.document_type).toBe('article')
})

test('running migrations twice does not throw (idempotent)', () => {
  const db = new Database(':memory:')
  db.exec(`CREATE TABLE sections_imrad (id INTEGER PRIMARY KEY, nom TEXT NOT NULL)`)
  runMigrations(db)
  expect(() => runMigrations(db)).not.toThrow()
})
