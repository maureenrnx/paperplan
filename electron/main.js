const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { openDb } = require('./db/db.js')
const { registerAllIpc } = require('./ipcRegister.js')

// Keep the on-disk storage folder name stable even if the app's display name
// (productName) changes later — decoupling the brand from the data location
// avoids silently pointing at a fresh, empty userData dir after a rename.
app.setPath('userData', path.join(app.getPath('appData'), 'master-tracker'))

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  if (process.env.ELECTRON_START_URL) {
    win.loadURL(process.env.ELECTRON_START_URL)
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'))
  }
}

app.whenReady().then(() => {
  const db = openDb(path.join(app.getPath('userData'), 'master_tracker.db'))
  const uploadsDir = path.join(app.getPath('userData'), 'uploads')
  registerAllIpc(ipcMain, db, uploadsDir)
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
