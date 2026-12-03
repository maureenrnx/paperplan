const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('api', {
  settings: {
    get: (key) => ipcRenderer.invoke('settings:get', key),
    set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
  },
  shell: {
    openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  },
  sections: {
    list: () => ipcRenderer.invoke('sections:list'),
    updateStatus: (id, statut) => ipcRenderer.invoke('sections:updateStatus', id, statut),
    updateWordCount: (id, mots) => ipcRenderer.invoke('sections:updateWordCount', id, mots),
  },
  pomodoro: {
    start: (categorie) => ipcRenderer.invoke('pomodoro:start', categorie),
    end: (sessionId, dureeMin) => ipcRenderer.invoke('pomodoro:end', sessionId, dureeMin),
    totals: () => ipcRenderer.invoke('pomodoro:totals'),
  },
})
