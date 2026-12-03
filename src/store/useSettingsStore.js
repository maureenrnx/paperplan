import { create } from 'zustand'
import { t } from '../lib/i18n.js'

function applyDarkMode(darkMode) {
  document.documentElement.classList.toggle('dark', darkMode)
}

export const useSettingsStore = create((set, get) => ({
  language: 'fr',
  darkMode: false,
  loaded: false,

  load: async () => {
    const language = (await window.api.settings.get('language')) || 'fr'
    const darkModeValue = await window.api.settings.get('dark_mode')
    const darkMode = darkModeValue === 'true'
    applyDarkMode(darkMode)
    set({ language, darkMode, loaded: true })
  },

  setLanguage: async (language) => {
    await window.api.settings.set('language', language)
    set({ language })
  },

  setDarkMode: async (darkMode) => {
    await window.api.settings.set('dark_mode', String(darkMode))
    applyDarkMode(darkMode)
    set({ darkMode })
  },

  t: (key) => t(key, get().language),
}))
