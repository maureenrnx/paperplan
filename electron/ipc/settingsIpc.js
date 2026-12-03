const { getSetting, setSetting } = require('../db/db.js')

function registerSettingsIpc(ipcMain, db) {
  ipcMain.handle('settings:get', (_event, key) => getSetting(db, key))
  ipcMain.handle('settings:set', (_event, key, value) => setSetting(db, key, value))
}

module.exports = { registerSettingsIpc }
