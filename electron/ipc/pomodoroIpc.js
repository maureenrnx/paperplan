function startPomodoroSession(db, categorie) {
  const result = db
    .prepare('INSERT INTO pomodoro_sessions (categorie, duree_min, started_at) VALUES (?, NULL, ?)')
    .run(categorie, new Date().toISOString())
  return result.lastInsertRowid
}

function endPomodoroSession(db, sessionId, duree_min) {
  if (!(duree_min > 0)) {
    throw new RangeError('duree_min must be a positive number')
  }
  db.prepare('UPDATE pomodoro_sessions SET duree_min = ? WHERE id = ?').run(duree_min, sessionId)
}

function getTotalHoursByCategory(db) {
  const rows = db
    .prepare(
      `SELECT categorie, SUM(duree_min) as total_min FROM pomodoro_sessions
       WHERE duree_min IS NOT NULL GROUP BY categorie`
    )
    .all()
  const totals = { lecture: 0, redaction: 0 }
  for (const row of rows) {
    totals[row.categorie] = row.total_min / 60
  }
  return totals
}

function registerPomodoroIpc(ipcMain, db) {
  ipcMain.handle('pomodoro:start', (_event, categorie) => startPomodoroSession(db, categorie))
  ipcMain.handle('pomodoro:end', (_event, sessionId, dureeMin) => endPomodoroSession(db, sessionId, dureeMin))
  ipcMain.handle('pomodoro:totals', () => getTotalHoursByCategory(db))
}

module.exports = {
  startPomodoroSession,
  endPomodoroSession,
  getTotalHoursByCategory,
  registerPomodoroIpc,
}
