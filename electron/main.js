const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')
const { openDb } = require('./db/db.js')
const { registerAllIpc } = require('./ipcRegister.js')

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
