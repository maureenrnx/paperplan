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
    create: (data) => ipcRenderer.invoke('sections:create', data),
    delete: (id) => ipcRenderer.invoke('sections:delete', id),
    updateStatus: (id, statut) => ipcRenderer.invoke('sections:updateStatus', id, statut),
    updateWordCount: (id, mots) => ipcRenderer.invoke('sections:updateWordCount', id, mots),
    updateTarget: (id, mots) => ipcRenderer.invoke('sections:updateTarget', id, mots),
    updateName: (id, nom) => ipcRenderer.invoke('sections:updateName', id, nom),
    updateDocumentType: (id, documentType) => ipcRenderer.invoke('sections:updateDocumentType', id, documentType),
  },
  pomodoro: {
    start: (categorie) => ipcRenderer.invoke('pomodoro:start', categorie),
    end: (sessionId, dureeMin) => ipcRenderer.invoke('pomodoro:end', sessionId, dureeMin),
    totals: () => ipcRenderer.invoke('pomodoro:totals'),
  },
  sources: {
    create: (data) => ipcRenderer.invoke('sources:create', data),
    importPdf: (sourceId, filePath) => ipcRenderer.invoke('sources:importPdf', sourceId, filePath),
    list: (filters) => ipcRenderer.invoke('sources:list', filters),
    update: (id, patch) => ipcRenderer.invoke('sources:update', id, patch),
    exportBibtex: () => ipcRenderer.invoke('sources:exportBibtex'),
    readPdf: (sourceId) => ipcRenderer.invoke('sources:readPdf', sourceId),
    delete: (id) => ipcRenderer.invoke('sources:delete', id),
  },
  dialog: {
    openPdf: () => ipcRenderer.invoke('dialog:openPdf'),
    saveBibtex: (content) => ipcRenderer.invoke('dialog:saveBibtex', content),
  },
  tasks: {
    create: (data) => ipcRenderer.invoke('tasks:create', data),
    list: (filters) => ipcRenderer.invoke('tasks:list', filters),
    updateStatus: (id, statut) => ipcRenderer.invoke('tasks:updateStatus', id, statut),
    delete: (id) => ipcRenderer.invoke('tasks:delete', id),
  },
  milestones: {
    create: (data) => ipcRenderer.invoke('milestones:create', data),
    list: (yearMonth) => ipcRenderer.invoke('milestones:list', yearMonth),
  },
  journal: {
    create: (data) => ipcRenderer.invoke('journal:create', data),
    list: () => ipcRenderer.invoke('journal:list'),
    delete: (id) => ipcRenderer.invoke('journal:delete', id),
  },
  slides: {
    create: (data) => ipcRenderer.invoke('slides:create', data),
    list: () => ipcRenderer.invoke('slides:list'),
    reorder: (orderedIds) => ipcRenderer.invoke('slides:reorder', orderedIds),
    delete: (id) => ipcRenderer.invoke('slides:delete', id),
  },
})
