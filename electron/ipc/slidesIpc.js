function createSlide(db, data) {
  const result = db
    .prepare(
      'INSERT INTO presentation_slides (ordre, titre, idees_cles, duree_cible_sec) VALUES (?, ?, ?, ?)'
    )
    .run(data.ordre, data.titre || null, data.idees_cles || null, data.duree_cible_sec || null)
  return result.lastInsertRowid
}

function listSlides(db) {
  return db.prepare('SELECT * FROM presentation_slides ORDER BY ordre').all()
}

function reorderSlides(db, orderedIds) {
  const update = db.prepare('UPDATE presentation_slides SET ordre = ? WHERE id = ?')
  const tx = db.transaction((ids) => {
    ids.forEach((id, index) => update.run(index + 1, id))
  })
  tx(orderedIds)
}

function deleteSlide(db, id) {
  db.prepare('DELETE FROM presentation_slides WHERE id = ?').run(id)
}

function registerSlidesIpc(ipcMain, db) {
  ipcMain.handle('slides:create', (_event, data) => createSlide(db, data))
  ipcMain.handle('slides:list', () => listSlides(db))
  ipcMain.handle('slides:reorder', (_event, orderedIds) => reorderSlides(db, orderedIds))
  ipcMain.handle('slides:delete', (_event, id) => deleteSlide(db, id))
}

module.exports = { createSlide, listSlides, reorderSlides, deleteSlide, registerSlidesIpc }
