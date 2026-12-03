import { useEffect, useState } from 'react'
import Countdown from './Countdown.jsx'

const DEFAULT_FICHE_DEADLINE = '2026-12-31'
const DEFAULT_SOUTENANCE_DEADLINE = '2027-06-30'

export default function Header() {
  const [overleafUrl, setOverleafUrl] = useState(null)
  const [ficheDeadline, setFicheDeadline] = useState(DEFAULT_FICHE_DEADLINE)
  const [soutenanceDeadline, setSoutenanceDeadline] = useState(DEFAULT_SOUTENANCE_DEADLINE)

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

  const openSettings = async () => {
    const url = window.prompt('Lien Overleaf', overleafUrl || '')
    if (url !== null) await window.api.settings.set('overleaf_url', url)

    const fiche = window.prompt('Échéance fiche de lecture (AAAA-MM-JJ)', ficheDeadline)
    if (fiche !== null) await window.api.settings.set('fiche_deadline', fiche)

    const soutenance = window.prompt('Échéance rendu & soutenance (AAAA-MM-JJ)', soutenanceDeadline)
    if (soutenance !== null) await window.api.settings.set('soutenance_deadline', soutenance)

    await loadSettings()
  }

  return (
    <header className="bg-white shadow-sm px-6 py-3 flex items-center justify-between">
      <h1 className="text-2xl font-semibold text-indigo-600">Master Tracker</h1>
      <div className="flex items-center gap-4">
        <Countdown label="Fiche de lecture" targetDateISO={ficheDeadline} />
        <Countdown label="Rendu & Soutenance" targetDateISO={soutenanceDeadline} />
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
    </header>
  )
}
