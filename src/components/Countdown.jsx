import { useEffect, useState } from 'react'
import { formatCountdown } from '../lib/time.js'

export default function Countdown({ label, targetDateISO, onSave }) {
  const [editing, setEditing] = useState(false)
  const [draftDate, setDraftDate] = useState(targetDateISO)

  useEffect(() => {
    setDraftDate(targetDateISO)
  }, [targetDateISO])

  const { days, label: countdownLabel } = formatCountdown(targetDateISO, new Date().toISOString())

  const submit = (e) => {
    e.preventDefault()
    onSave(draftDate)
    setEditing(false)
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="flex flex-col items-center px-3 hover:bg-slate-50 rounded-lg py-1"
        onClick={() => setEditing((v) => !v)}
      >
        <span className="text-xs text-slate-500">{label}</span>
        <span className="text-lg font-semibold text-red-600">{days}j</span>
        <span className="text-[10px] text-slate-400">{countdownLabel}</span>
      </button>

      {editing && (
        <form
          onSubmit={submit}
          className="absolute left-1/2 -translate-x-1/2 top-full mt-1 w-56 bg-white rounded-xl shadow-lg border border-slate-100 p-3 flex flex-col gap-2 z-20"
        >
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-slate-700">{label}</span>
            <input
              type="date"
              className="rounded border border-slate-200 p-2 text-sm"
              value={draftDate}
              onChange={(e) => setDraftDate(e.target.value)}
              autoFocus
            />
          </label>
          <div className="flex gap-2 justify-end">
            <button type="button" className="px-2 py-1 rounded bg-slate-100 text-xs" onClick={() => setEditing(false)}>
              Annuler
            </button>
            <button type="submit" className="px-2 py-1 rounded bg-indigo-500 text-white text-xs">
              Enregistrer
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
