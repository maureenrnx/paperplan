const fs = require('fs')
const path = require('path')

function rowToSource(row) {
  return {
    ...row,
    tags: row.tags ? JSON.parse(row.tags) : [],
    citations_extraits: row.citations_extraits ? JSON.parse(row.citations_extraits) : [],
  }
}

function createSource(db, data) {
  const result = db
    .prepare(
      `INSERT INTO sources
        (titre, auteurs, annee, chemin_pdf, statut, tags, problematique, methodologie, resultats_cles, limites, citations_extraits, cle_citation, bibtex)
       VALUES (@titre, @auteurs, @annee, @chemin_pdf, @statut, @tags, @problematique, @methodologie, @resultats_cles, @limites, @citations_extraits, @cle_citation, @bibtex)`
    )
    .run({
      titre: data.titre || null,
      auteurs: data.auteurs || null,
      annee: data.annee || null,
      chemin_pdf: data.chemin_pdf || null,
      statut: data.statut || 'a_lire',
      tags: JSON.stringify(data.tags || []),
      problematique: data.problematique || null,
      methodologie: data.methodologie || null,
      resultats_cles: data.resultats_cles || null,
      limites: data.limites || null,
      citations_extraits: JSON.stringify(data.citations_extraits || []),
      cle_citation: data.cle_citation || null,
      bibtex: data.bibtex || null,
    })
  return result.lastInsertRowid
}

function listSources(db, filters = {}) {
  let query = 'SELECT * FROM sources'
  const params = []
  if (filters.statut) {
    query += ' WHERE statut = ?'
    params.push(filters.statut)
  }
  query += ' ORDER BY id'
  return db.prepare(query).all(...params).map(rowToSource)
}

function updateSource(db, id, patch) {
  const current = db.prepare('SELECT * FROM sources WHERE id = ?').get(id)
  if (!current) throw new Error(`source ${id} not found`)
  const merged = {
    ...current,
    ...patch,
    tags: JSON.stringify(patch.tags !== undefined ? patch.tags : JSON.parse(current.tags || '[]')),
    citations_extraits: JSON.stringify(
      patch.citations_extraits !== undefined
        ? patch.citations_extraits
        : JSON.parse(current.citations_extraits || '[]')
    ),
  }
  db.prepare(
    `UPDATE sources SET titre=@titre, auteurs=@auteurs, annee=@annee, chemin_pdf=@chemin_pdf, statut=@statut,
      tags=@tags, problematique=@problematique, methodologie=@methodologie, resultats_cles=@resultats_cles,
      limites=@limites, citations_extraits=@citations_extraits, cle_citation=@cle_citation, bibtex=@bibtex
     WHERE id=@id`
  ).run({ ...merged, id })
}

function uniqueDestPath(uploadsDir, filename) {
  const ext = path.extname(filename)
  const base = path.basename(filename, ext)
  let candidate = filename
  let n = 2
  while (fs.existsSync(path.join(uploadsDir, candidate))) {
    candidate = `${base}-${n}${ext}`
    n += 1
  }
  return path.join(uploadsDir, candidate)
}

function importPdf(db, sourceId, sourcePath, uploadsDir) {
  if (path.extname(sourcePath).toLowerCase() !== '.pdf') {
    throw new Error('only .pdf files can be imported')
  }
  fs.mkdirSync(uploadsDir, { recursive: true })
  const destPath = uniqueDestPath(uploadsDir, path.basename(sourcePath))
  fs.copyFileSync(sourcePath, destPath)
  db.prepare('UPDATE sources SET chemin_pdf = ? WHERE id = ?').run(destPath, sourceId)
  return destPath
}

function readPdfFile(db, sourceId) {
  const row = db.prepare('SELECT chemin_pdf FROM sources WHERE id = ?').get(sourceId)
  if (!row || !row.chemin_pdf) {
    throw new Error(`source ${sourceId} has no imported PDF`)
  }
  return fs.readFileSync(row.chemin_pdf)
}

function deleteSource(db, id) {
  const row = db.prepare('SELECT chemin_pdf FROM sources WHERE id = ?').get(id)
  db.prepare('DELETE FROM sources WHERE id = ?').run(id)
  if (row && row.chemin_pdf) {
    fs.rmSync(row.chemin_pdf, { force: true })
  }
}

function registerSourcesIpc(ipcMain, db, uploadsDir) {
  ipcMain.handle('sources:create', (_event, data) => createSource(db, data))
  ipcMain.handle('sources:importPdf', (_event, sourceId, filePath) =>
    importPdf(db, sourceId, filePath, uploadsDir)
  )
  ipcMain.handle('sources:list', (_event, filters) => listSources(db, filters))
  ipcMain.handle('sources:update', (_event, id, patch) => updateSource(db, id, patch))
  ipcMain.handle('sources:readPdf', (_event, sourceId) => readPdfFile(db, sourceId))
  ipcMain.handle('sources:delete', (_event, id) => deleteSource(db, id))
}

module.exports = {
  createSource,
  listSources,
  updateSource,
  importPdf,
  readPdfFile,
  deleteSource,
  registerSourcesIpc,
}
