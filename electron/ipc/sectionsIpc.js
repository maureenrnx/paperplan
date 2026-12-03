function listSections(db) {
  return db.prepare('SELECT * FROM sections_imrad ORDER BY id').all()
}

function updateSectionStatus(db, id, statut) {
  db.prepare('UPDATE sections_imrad SET statut = ?, updated_at = ? WHERE id = ?').run(
    statut,
    new Date().toISOString(),
    id
  )
}

function updateSectionWordCount(db, id, mots_actuels) {
  db.prepare('UPDATE sections_imrad SET mots_actuels = ?, updated_at = ? WHERE id = ?').run(
    mots_actuels,
    new Date().toISOString(),
    id
  )
}

function updateSectionTarget(db, id, mots_objectif) {
  db.prepare('UPDATE sections_imrad SET mots_objectif = ?, updated_at = ? WHERE id = ?').run(
    mots_objectif,
    new Date().toISOString(),
    id
  )
}

function registerSectionsIpc(ipcMain, db) {
  ipcMain.handle('sections:list', () => listSections(db))
  ipcMain.handle('sections:updateStatus', (_event, id, statut) => updateSectionStatus(db, id, statut))
  ipcMain.handle('sections:updateWordCount', (_event, id, mots) => updateSectionWordCount(db, id, mots))
  ipcMain.handle('sections:updateTarget', (_event, id, mots) => updateSectionTarget(db, id, mots))
}

module.exports = {
  listSections,
  updateSectionStatus,
  updateSectionWordCount,
  updateSectionTarget,
  registerSectionsIpc,
}
