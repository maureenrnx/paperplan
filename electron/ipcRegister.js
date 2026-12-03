const { shell } = require('electron')
const { registerSettingsIpc } = require('./ipc/settingsIpc.js')

function registerAllIpc(ipcMain, db) {
  registerSettingsIpc(ipcMain, db)
  ipcMain.handle('shell:openExternal', (_event, url) => shell.openExternal(url))
}

module.exports = { registerAllIpc }
