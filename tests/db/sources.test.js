import { test, expect, beforeEach } from 'vitest'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { openDb } from '../../electron/db/db.js'
import { createSource, listSources, importPdf, readPdfFile, deleteSource } from '../../electron/ipc/sourcesIpc.js'

let db
let uploadsDir

beforeEach(() => {
  db = openDb(':memory:')
  uploadsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'master-tracker-uploads-'))
})

test('createSource then listSources returns it', () => {
  const id = createSource(db, { titre: 'Une source', statut: 'a_lire' })
  const sources = listSources(db)
  expect(sources.find((s) => s.id === id).titre).toBe('Une source')
})

test('listSources({statut}) filters correctly', () => {
  createSource(db, { titre: 'A lire', statut: 'a_lire' })
  createSource(db, { titre: 'Fichée', statut: 'fiche' })
  const fiched = listSources(db, { statut: 'fiche' })
  expect(fiched).toHaveLength(1)
  expect(fiched[0].titre).toBe('Fichée')
})

test('importPdf with a non-pdf path throws', () => {
  const id = createSource(db, { titre: 'X', statut: 'a_lire' })
  const txtPath = path.join(uploadsDir, 'notes.txt')
  fs.writeFileSync(txtPath, 'not a pdf')
  expect(() => importPdf(db, id, txtPath, uploadsDir)).toThrow()
})

test('importPdf called twice with same-named file produces two distinct stored filenames', () => {
  const sourceFile = path.join(uploadsDir, 'origin', 'article.pdf')
  fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
  fs.writeFileSync(sourceFile, '%PDF-1.4 fake')

  const id1 = createSource(db, { titre: 'A', statut: 'a_lire' })
  const id2 = createSource(db, { titre: 'B', statut: 'a_lire' })

  const stored1 = importPdf(db, id1, sourceFile, uploadsDir)
  const stored2 = importPdf(db, id2, sourceFile, uploadsDir)

  expect(stored1).not.toBe(stored2)
  expect(fs.existsSync(stored1)).toBe(true)
  expect(fs.existsSync(stored2)).toBe(true)
})

test('readPdfFile returns the bytes of the imported PDF', () => {
  const sourceFile = path.join(uploadsDir, 'origin', 'article.pdf')
  fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
  fs.writeFileSync(sourceFile, '%PDF-1.4 fake-content')

  const id = createSource(db, { titre: 'A', statut: 'a_lire' })
  importPdf(db, id, sourceFile, uploadsDir)

  const bytes = readPdfFile(db, id)
  expect(Buffer.from(bytes).toString()).toBe('%PDF-1.4 fake-content')
})

test('readPdfFile throws when the source has no imported PDF yet', () => {
  const id = createSource(db, { titre: 'No PDF', statut: 'a_lire' })
  expect(() => readPdfFile(db, id)).toThrow()
})

test('deleteSource removes the row and its imported PDF file', () => {
  const sourceFile = path.join(uploadsDir, 'origin', 'article.pdf')
  fs.mkdirSync(path.dirname(sourceFile), { recursive: true })
  fs.writeFileSync(sourceFile, '%PDF-1.4 fake')

  const id = createSource(db, { titre: 'À supprimer', statut: 'a_lire' })
  const stored = importPdf(db, id, sourceFile, uploadsDir)
  expect(fs.existsSync(stored)).toBe(true)

  deleteSource(db, id)

  expect(listSources(db).find((s) => s.id === id)).toBeUndefined()
  expect(fs.existsSync(stored)).toBe(false)
})

test('deleteSource on a source with no imported PDF does not throw', () => {
  const id = createSource(db, { titre: 'Sans PDF', statut: 'a_lire' })
  expect(() => deleteSource(db, id)).not.toThrow()
})
