import { useEffect, useState } from 'react'
import { pickQuoteForDate, quotePool } from '../lib/quotes.js'

function encouragementFor(pct) {
  if (pct === 0) return "Chaque grand article a commencé par une première phrase."
  if (pct < 50) return `${pct}% des sections validées — l'élan est là, continuez.`
  if (pct < 100) return `${pct}% validé : la ligne d'arrivée se rapproche.`
  return 'Toutes les sections sont validées — place à la relecture finale !'
}

export default function MotivationBanner() {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    ;(async () => {
      const sections = await window.api.sections.list()
      if (sections.length === 0) return
      const validated = sections.filter((s) => s.statut === 'Validé').length
      setPct(Math.round((validated / sections.length) * 100))
    })()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const quote = pickQuoteForDate(today, quotePool)

  return (
    <div className="bg-gradient-to-r from-indigo-500 via-violet-500 to-corail-500 text-white px-6 py-3">
      <p className="italic">« {quote} »</p>
      <p className="text-sm opacity-90 mt-1">{encouragementFor(pct)}</p>
    </div>
  )
}
