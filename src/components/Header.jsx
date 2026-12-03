import { useEffect, useState } from 'react'
import Countdown from './Countdown.jsx'

const DEFAULT_FICHE_DEADLINE = '2026-12-31'
const DEFAULT_SOUTENANCE_DEADLINE = '2027-06-30'

export default function Header() {
  const [overleafUrl, setOverleafUrl] = useState(null)
  const [ficheDeadline, setFicheDeadline] = useState(DEFAULT_FICHE_DEADLINE)
  const [soutenanceDeadline, setSoutenanceDeadline] = useState(DEFAULT_SOUTENANCE_DEADLINE)
  const [showSettings, setShowSettings] = useState(false)
  const [draft, setDraft] = useState({ overleafUrl: '', ficheDeadline: '', soutenanceDeadline: '' })

  const loadSettings = async () => {
    const url = await window.api.settings.get('overleaf_url')
    setOverleafUrl(url)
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
    if (overleafUrl) window.api.shell.openExternal(overleafUrl)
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
        <h1 className="text-2xl font-semibold text-indigo-600">Master Tracker</h1>
        <div className="flex items-center gap-4">
          <Countdown label="Fiche de lecture" targetDateISO={ficheDeadline} onSave={saveFicheDeadline} />
          <Countdown label="Rendu & Soutenance" targetDateISO={soutenanceDeadline} onSave={saveSoutenanceDeadline} />
          <button
            className="px-4 py-2 rounded-lg bg-violet-500 text-white text-sm disabled:opacity-40"
            onClick={openOverleaf}
            disabled={!overleafUrl}
          >
            Overleaf
          </button>
          <button className="px-3 py-2 rounded-lg bg-slate-100 text-slate-600 text-sm" onClick={openSettings}>
            Paramètres
          </button>
        </div>
      </div>

      {showSettings && (
        <form
          onSubmit={saveSettings}
          className="absolute right-6 top-full mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 p-4 flex flex-col gap-3 z-10"
        >
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Lien Overleaf</span>
            <input
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.overleafUrl}
              onChange={(e) => setDraft((d) => ({ ...d, overleafUrl: e.target.value }))}
              placeholder="https://www.overleaf.com/project/..."
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Échéance fiche de lecture</span>
            <input
              type="date"
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.ficheDeadline}
              onChange={(e) => setDraft((d) => ({ ...d, ficheDeadline: e.target.value }))}
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium text-slate-700">Échéance rendu & soutenance</span>
            <input
              type="date"
              className="rounded border border-slate-200 p-2 text-sm"
              value={draft.soutenanceDeadline}
              onChange={(e) => setDraft((d) => ({ ...d, soutenanceDeadline: e.target.value }))}
            />
          </label>
          <div className="flex gap-2 justify-end">
            <button type="button" className="px-3 py-2 rounded-lg bg-slate-100 text-sm" onClick={() => setShowSettings(false)}>
              Annuler
            </button>
            <button type="submit" className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm">
              Enregistrer
            </button>
          </div>
        </form>
      )}
    </header>
  )
}
