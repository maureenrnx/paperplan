import { useEffect, useState } from 'react'
import Countdown from './Countdown.jsx'
import { DEFAULT_FICHE_DEADLINE, DEFAULT_SOUTENANCE_DEADLINE, DEFAULT_OVERLEAF_URL } from '../lib/deadlines.js'
import { useSettingsStore } from '../store/useSettingsStore.js'

export default function Header() {
  const [overleafUrl, setOverleafUrl] = useState(DEFAULT_OVERLEAF_URL)
  const [ficheDeadline, setFicheDeadline] = useState(DEFAULT_FICHE_DEADLINE)
  const [soutenanceDeadline, setSoutenanceDeadline] = useState(DEFAULT_SOUTENANCE_DEADLINE)
  const [showSettings, setShowSettings] = useState(false)
  const [draft, setDraft] = useState({ overleafUrl: '', ficheDeadline: '', soutenanceDeadline: '' })

  const t = useSettingsStore((s) => s.t)
  const language = useSettingsStore((s) => s.language)
  const darkMode = useSettingsStore((s) => s.darkMode)
  const setLanguage = useSettingsStore((s) => s.setLanguage)
  const setDarkMode = useSettingsStore((s) => s.setDarkMode)

  const loadSettings = async () => {
    const url = await window.api.settings.get('overleaf_url')
    setOverleafUrl(url || DEFAULT_OVERLEAF_URL)
    const fiche = await window.api.settings.get('fiche_deadline')
    setFicheDeadline(fiche || DEFAULT_FICHE_DEADLINE)
    const soutenance = await window.api.settings.get('soutenance_deadline')
    setSoutenanceDeadline(soutenance || DEFAULT_SOUTENANCE_DEADLINE)
  }

  useEffect(() => {
    loadSettings()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const openOverleaf = () => {
    window.api.shell.openExternal(overleafUrl)
  }

  const saveFicheDeadline = async (date) => {
    await window.api.settings.set('fiche_deadline', date)
    setFicheDeadline(date)
  }

  const saveSoutenanceDeadline = async (date) => {
    await window.api.settings.set('soutenance_deadline', date)
    setSoutenanceDeadline(date)
  }

  const openSettings = () => {
    setDraft({
      overleafUrl: overleafUrl || '',
      ficheDeadline,
      soutenanceDeadline,
    })
    setShowSettings(true)
  }

  const saveSettings = async (e) => {
    e.preventDefault()
    await window.api.settings.set('overleaf_url', draft.overleafUrl)
    await window.api.settings.set('fiche_deadline', draft.ficheDeadline)
    await window.api.settings.set('soutenance_deadline', draft.soutenanceDeadline)
    await loadSettings()
    setShowSettings(false)
  }

  return (
    <header className="bg-white shadow-sm px-6 py-3 relative">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-indigo-600">{t('header.appName')}</h1>
        <div className="flex items-center gap-4">
          <Countdown label={t('header.ficheLabel')} targetDateISO={ficheDeadline} onSave={saveFicheDeadline} />
          <Countdown label={t('header.soutenanceLabel')} targetDateISO={soutenanceDeadline} onSave={saveSoutenanceDeadline} />
          <button className="px-4 py-2 rounded-lg bg-violet-500 text-white text-sm" onClick={openOverleaf}>
            {t('header.overleaf')}
          </button>
          <button className="px-3 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm" onClick={openSettings}>
            {t('header.settings')}
          </button>
        </div>
      </div>

      {showSettings && (
        <form
          onSubmit={saveSettings}
          className="absolute right-6 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 p-4 flex flex-col gap-3 z-10"
        >
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">{t('header.overleafLinkLabel')}</span>
            <input
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.overleafUrl}
              onChange={(e) => setDraft((d) => ({ ...d, overleafUrl: e.target.value }))}
              placeholder={DEFAULT_OVERLEAF_URL}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">{t('header.ficheDeadlineLabel')}</span>
            <input
              type="date"
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.ficheDeadline}
              onChange={(e) => setDraft((d) => ({ ...d, ficheDeadline: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">{t('header.soutenanceDeadlineLabel')}</span>
            <input
              type="date"
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.soutenanceDeadline}
              onChange={(e) => setDraft((d) => ({ ...d, soutenanceDeadline: e.target.value }))}
            />
          </label>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3">
            <span className="font-medium text-slate-700 text-sm">{t('header.darkMode')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={darkMode}
              onClick={() => setDarkMode(!darkMode)}
              className={`w-10 h-6 rounded-full flex items-center px-0.5 transition-colors ${
                darkMode ? 'bg-indigo-500 justify-end' : 'bg-slate-200 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow" />
            </button>
          </div>

          <label className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">{t('header.language')}</span>
            <select
              className="rounded border border-slate-200 p-1 text-sm"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </label>

          <div className="flex gap-2 justify-end">
            <button type="button" className="px-3 py-2 rounded-lg bg-slate-100 text-sm" onClick={() => setShowSettings(false)}>
              {t('header.cancel')}
            </button>
            <button type="submit" className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm">
              {t('header.save')}
            </button>
          </div>
        </form>
      )}
    </header>
  )
}
