function createJournalEntry(db, { date, contenu }) {
  const result = db
    .prepare('INSERT INTO journal_entries (date, contenu) VALUES (?, ?)')
    .run(date, contenu || null)
  return result.lastInsertRowid
}

function listJournalEntries(db) {
  return db.prepare('SELECT * FROM journal_entries ORDER BY date DESC, id DESC').all()
}

function deleteJournalEntry(db, id) {
  db.prepare('DELETE FROM journal_entries WHERE id = ?').run(id)
}

function registerJournalIpc(ipcMain, db) {
  ipcMain.handle('journal:create', (_event, data) => createJournalEntry(db, data))
  ipcMain.handle('journal:list', () => listJournalEntries(db))
  ipcMain.handle('journal:delete', (_event, id) => deleteJournalEntry(db, id))
}

module.exports = { createJournalEntry, listJournalEntries, deleteJournalEntry, registerJournalIpc }
