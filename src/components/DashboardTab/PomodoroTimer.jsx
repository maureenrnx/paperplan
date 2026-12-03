import { useEffect } from 'react'
import { usePomodoroStore } from '../../store/usePomodoroStore.js'

export default function PomodoroTimer() {
  const { categorie, phase, secondsLeft, running, totals, setCategorie, start, pause, reset, refreshTotals } =
    usePomodoroStore()

  useEffect(() => {
    refreshTotals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 flex flex-col gap-3">
      <h3 className="font-semibold text-slate-800">Pomodoro</h3>
      <div className="flex gap-2">
        {['lecture', 'redaction'].map((cat) => (
          <button
            key={cat}
            className={`px-3 py-1 rounded-full text-sm ${
              categorie === cat ? 'bg-violet-500 text-white' : 'bg-slate-100 text-slate-600'
            }`}
            onClick={() => setCategorie(cat)}
            disabled={running}
          >
            {cat === 'lecture' ? 'Lecture' : 'Rédaction'}
          </button>
        ))}
      </div>
      <div className="text-4xl font-mono text-center text-indigo-600">
        {minutes}:{seconds}
      </div>
      <p className="text-center text-sm text-slate-500 capitalize">{phase}</p>
      <div className="flex gap-2 justify-center">
        {!running ? (
          <button className="px-4 py-2 rounded-lg bg-emerald-500 text-white" onClick={start}>
            Démarrer
          </button>
        ) : (
          <button className="px-4 py-2 rounded-lg bg-corail-500 text-white" onClick={pause}>
            Pause
          </button>
        )}
        <button className="px-4 py-2 rounded-lg bg-slate-100" onClick={reset}>
          Réinitialiser
        </button>
      </div>
      <div className="text-sm text-slate-500 text-center">
        Total — Lecture: {totals.lecture.toFixed(1)}h · Rédaction: {totals.redaction.toFixed(1)}h
      </div>
    </div>
  )
}
