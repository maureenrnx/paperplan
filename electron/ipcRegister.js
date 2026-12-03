const { shell } = require('electron')
const { registerSettingsIpc } = require('./ipc/settingsIpc.js')
const { registerSectionsIpc } = require('./ipc/sectionsIpc.js')
const { registerPomodoroIpc } = require('./ipc/pomodoroIpc.js')

function registerAllIpc(ipcMain, db) {
  registerSettingsIpc(ipcMain, db)
  registerSectionsIpc(ipcMain, db)
  registerPomodoroIpc(ipcMain, db)
  ipcMain.handle('shell:openExternal', (_event, url) => shell.openExternal(url))
}

module.exports = { registerAllIpc }
