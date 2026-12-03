function listSections(db) {
  return db.prepare('SELECT * FROM sections_imrad ORDER BY id').all()
}

function createSection(db, data) {
  const result = db
    .prepare('INSERT INTO sections_imrad (nom, document_type, statut) VALUES (?, ?, ?)')
    .run(data.nom, data.document_type || 'article', 'a_commencer')
  return result.lastInsertRowid
}

function deleteSection(db, id) {
  db.prepare('DELETE FROM sections_imrad WHERE id = ?').run(id)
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

function updateSectionName(db, id, nom) {
  db.prepare('UPDATE sections_imrad SET nom = ?, updated_at = ? WHERE id = ?').run(nom, new Date().toISOString(), id)
}

function updateSectionDocumentType(db, id, document_type) {
  db.prepare('UPDATE sections_imrad SET document_type = ?, updated_at = ? WHERE id = ?').run(
    document_type,
    new Date().toISOString(),
    id
  )
}

function registerSectionsIpc(ipcMain, db) {
  ipcMain.handle('sections:list', () => listSections(db))
  ipcMain.handle('sections:create', (_event, data) => createSection(db, data))
  ipcMain.handle('sections:delete', (_event, id) => deleteSection(db, id))
  ipcMain.handle('sections:updateStatus', (_event, id, statut) => updateSectionStatus(db, id, statut))
  ipcMain.handle('sections:updateWordCount', (_event, id, mots) => updateSectionWordCount(db, id, mots))
  ipcMain.handle('sections:updateTarget', (_event, id, mots) => updateSectionTarget(db, id, mots))
  ipcMain.handle('sections:updateName', (_event, id, nom) => updateSectionName(db, id, nom))
  ipcMain.handle('sections:updateDocumentType', (_event, id, documentType) =>
    updateSectionDocumentType(db, id, documentType)
  )
}

module.exports = {
  listSections,
  createSection,
  deleteSection,
  updateSectionStatus,
  updateSectionWordCount,
  updateSectionTarget,
  updateSectionName,
  updateSectionDocumentType,
  registerSectionsIpc,
}
