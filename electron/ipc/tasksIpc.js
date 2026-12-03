function createTask(db, data) {
  const result = db
    .prepare(
      `INSERT INTO tasks (titre, phase, priorite, statut, date_echeance, source_note_id)
       VALUES (@titre, @phase, @priorite, @statut, @date_echeance, @source_note_id)`
    )
    .run({
      titre: data.titre,
      phase: data.phase || null,
      priorite: data.priorite || null,
      statut: data.statut || 'a_faire',
      date_echeance: data.date_echeance || null,
      source_note_id: data.source_note_id || null,
    })
  return result.lastInsertRowid
}

function listTasks(db, filters = {}) {
  const clauses = []
  const params = []
  if (filters.phase) {
    clauses.push('phase = ?')
    params.push(filters.phase)
  }
  if (filters.priorite) {
    clauses.push('priorite = ?')
    params.push(filters.priorite)
  }
  let query = 'SELECT * FROM tasks'
  if (clauses.length) query += ' WHERE ' + clauses.join(' AND ')
  query += ' ORDER BY id'
  return db.prepare(query).all(...params)
}

function updateTaskStatus(db, id, statut) {
  db.prepare('UPDATE tasks SET statut = ? WHERE id = ?').run(statut, id)
}

function deleteTask(db, id) {
  db.prepare('DELETE FROM tasks WHERE id = ?').run(id)
}

function createMilestone(db, data) {
  const result = db
    .prepare('INSERT INTO calendar_milestones (titre, date, type) VALUES (?, ?, ?)')
    .run(data.titre, data.date, data.type || null)
  return result.lastInsertRowid
}

function listMilestones(db, yearMonth) {
  return db
    .prepare("SELECT * FROM calendar_milestones WHERE substr(date, 1, 7) = ? ORDER BY date")
    .all(yearMonth)
}

function registerTasksIpc(ipcMain, db) {
  ipcMain.handle('tasks:create', (_event, data) => createTask(db, data))
  ipcMain.handle('tasks:list', (_event, filters) => listTasks(db, filters))
  ipcMain.handle('tasks:updateStatus', (_event, id, statut) => updateTaskStatus(db, id, statut))
  ipcMain.handle('tasks:delete', (_event, id) => deleteTask(db, id))
  ipcMain.handle('milestones:create', (_event, data) => createMilestone(db, data))
  ipcMain.handle('milestones:list', (_event, yearMonth) => listMilestones(db, yearMonth))
}

module.exports = {
  createTask,
  listTasks,
  updateTaskStatus,
  deleteTask,
  createMilestone,
  listMilestones,
  registerTasksIpc,
}
