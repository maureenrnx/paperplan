const { shell, dialog } = require('electron')
const fs = require('fs')
const { registerSettingsIpc } = require('./ipc/settingsIpc.js')
const { registerSectionsIpc } = require('./ipc/sectionsIpc.js')
const { registerPomodoroIpc } = require('./ipc/pomodoroIpc.js')
const { registerSourcesIpc, listSources } = require('./ipc/sourcesIpc.js')
const { registerTasksIpc } = require('./ipc/tasksIpc.js')
const { registerJournalIpc } = require('./ipc/journalIpc.js')
const { registerSlidesIpc } = require('./ipc/slidesIpc.js')

function registerAllIpc(ipcMain, db, uploadsDir) {
  registerSettingsIpc(ipcMain, db)
  registerSectionsIpc(ipcMain, db)
  registerPomodoroIpc(ipcMain, db)
  registerSourcesIpc(ipcMain, db, uploadsDir)
  registerTasksIpc(ipcMain, db)
  registerJournalIpc(ipcMain, db)
  registerSlidesIpc(ipcMain, db)

  ipcMain.handle('shell:openExternal', (_event, url) => shell.openExternal(url))

  ipcMain.handle('sources:exportBibtex', async () => {
    const { generateBibtex } = await import('../src/lib/bibtex.js')
    return generateBibtex(listSources(db))
  })

  ipcMain.handle('dialog:openPdf', () => {
    const result = dialog.showOpenDialogSync({
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
      properties: ['openFile'],
    })
    return result && result.length > 0 ? result[0] : null
  })

  ipcMain.handle('dialog:saveBibtex', (_event, content) => {
    const result = dialog.showSaveDialogSync({
      defaultPath: 'references.bib',
      filters: [{ name: 'BibTeX', extensions: ['bib'] }],
    })
    if (!result) return null
    fs.writeFileSync(result, content)
    return result
  })
}

module.exports = { registerAllIpc }
