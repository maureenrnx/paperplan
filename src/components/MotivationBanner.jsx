import { useEffect, useState } from 'react'
import { pickQuoteForDate, quotePool, quotePoolEn } from '../lib/quotes.js'
import { useSettingsStore } from '../store/useSettingsStore.js'

function encouragementFor(pct, lang) {
  if (lang === 'en') {
    if (pct === 0) return 'Every great paper started with a first sentence.'
    if (pct < 50) return `${pct}% of sections validated — the momentum is there, keep going.`
    if (pct < 100) return `${pct}% validated: the finish line is getting closer.`
    return 'All sections are validated — time for the final proofread!'
  }
  if (pct === 0) return "Chaque grand article a commencé par une première phrase."
  if (pct < 50) return `${pct}% des sections validées — l'élan est là, continuez.`
  if (pct < 100) return `${pct}% validé : la ligne d'arrivée se rapproche.`
  return 'Toutes les sections sont validées — place à la relecture finale !'
}

export default function MotivationBanner() {
  const [pct, setPct] = useState(0)
  const language = useSettingsStore((s) => s.language)

  useEffect(() => {
    ;(async () => {
      const sections = await window.api.sections.list()
      if (sections.length === 0) return
      const validated = sections.filter((s) => s.statut === 'valide').length
      setPct(Math.round((validated / sections.length) * 100))
    })()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const quote = pickQuoteForDate(today, language === 'en' ? quotePoolEn : quotePool)

  return (
    <div className="bg-gradient-to-r from-indigo-500 via-violet-500 to-corail-500 text-white px-6 py-3">
      <p className="italic">« {quote} »</p>
      <p className="text-sm opacity-90 mt-1">{encouragementFor(pct, language)}</p>
    </div>
  )
}
