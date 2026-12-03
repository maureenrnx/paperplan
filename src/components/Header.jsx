import { useEffect, useState } from 'react'
import Countdown from './Countdown.jsx'

const DEFAULT_FICHE_DEADLINE = '2026-12-31'
const DEFAULT_SOUTENANCE_DEADLINE = '2027-06-30'

export default function Header() {
  const [overleafUrl, setOverleafUrl] = useState(null)
  const [ficheDeadline, setFicheDeadline] = useState(DEFAULT_FICHE_DEADLINE)
  const [soutenanceDeadline, setSoutenanceDeadline] = useState(DEFAULT_SOUTENANCE_DEADLINE)

  useEffect(() => {
    ;(async () => {
      const url = await window.api.settings.get('overleaf_url')
      setOverleafUrl(url)
      const fiche = await window.api.settings.get('fiche_deadline')
      if (fiche) setFicheDeadline(fiche)
      const soutenance = await window.api.settings.get('soutenance_deadline')
      if (soutenance) setSoutenanceDeadline(soutenance)
    })()
  }, [])

  const openOverleaf = () => {
    if (overleafUrl) window.api.shell.openExternal(overleafUrl)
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
      </div>
    </header>
  )
}
