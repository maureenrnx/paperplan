import { test, expect } from 'vitest'
import { openDb, getSetting, setSetting } from '../../electron/db/db.js'

test('setSetting then getSetting round-trips', () => {
  const db = openDb(':memory:')
  setSetting(db, 'overleaf_url', 'https://overleaf.com/project/abc')
  expect(getSetting(db, 'overleaf_url')).toBe('https://overleaf.com/project/abc')
})

test('getSetting returns null for unknown key', () => {
  const db = openDb(':memory:')
  expect(getSetting(db, 'nope')).toBeNull()
})
