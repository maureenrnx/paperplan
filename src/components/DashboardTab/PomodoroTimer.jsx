import { useEffect } from 'react'
import { usePomodoroStore } from '../../store/usePomodoroStore.js'
import { useSettingsStore } from '../../store/useSettingsStore.js'

export default function PomodoroTimer() {
  const { categorie, phase, secondsLeft, running, totals, setCategorie, start, pause, reset, refreshTotals } =
    usePomodoroStore()
  const t = useSettingsStore((s) => s.t)

  useEffect(() => {
    refreshTotals()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const seconds = String(secondsLeft % 60).padStart(2, '0')

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 flex flex-col gap-3">
      <h3 className="font-semibold text-slate-800">{t('pomodoro.title')}</h3>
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
            {cat === 'lecture' ? t('pomodoro.lecture') : t('pomodoro.redaction')}
          </button>
        ))}
      </div>
      <div className="text-4xl font-mono text-center text-indigo-600">
        {minutes}:{seconds}
      </div>
      <p className="text-center text-sm text-slate-500">{t(`pomodoro.phase.${phase}`)}</p>
      <div className="flex gap-2 justify-center">
        {!running ? (
          <button className="px-4 py-2 rounded-lg bg-emerald-500 text-white" onClick={start}>
            {t('pomodoro.start')}
          </button>
        ) : (
          <button className="px-4 py-2 rounded-lg bg-corail-500 text-white" onClick={pause}>
            {t('pomodoro.pause')}
          </button>
        )}
        <button className="px-4 py-2 rounded-lg bg-slate-100" onClick={reset}>
          {t('pomodoro.reset')}
        </button>
      </div>
      <div className="text-sm text-slate-500 text-center">
        {t('pomodoro.totalsPrefix')} — {t('pomodoro.lecture')}: {totals.lecture.toFixed(1)}h · {t('pomodoro.redaction')}:{' '}
        {totals.redaction.toFixed(1)}h
      </div>
    </div>
  )
}
