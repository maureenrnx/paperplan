import { test, expect, beforeEach } from 'vitest'
import { openDb } from '../../electron/db/db.js'
import { createJournalEntry, listJournalEntries } from '../../electron/ipc/journalIpc.js'

let db
beforeEach(() => {
  db = openDb(':memory:')
})

test('listJournalEntries returns newest first', () => {
  createJournalEntry(db, { date: '2026-11-01', contenu: 'Première réunion' })
  createJournalEntry(db, { date: '2026-12-01', contenu: 'Deuxième réunion' })
  const entries = listJournalEntries(db)
  expect(entries).toHaveLength(2)
  expect(entries[0].contenu).toBe('Deuxième réunion')
  expect(entries[1].contenu).toBe('Première réunion')
})
