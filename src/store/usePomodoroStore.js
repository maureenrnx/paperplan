import { create } from 'zustand'
import { tickPomodoro, WORK_SEC } from '../lib/pomodoroMachine.js'

let intervalId = null

export const usePomodoroStore = create((set, get) => ({
  categorie: 'lecture',
  phase: 'travail',
  secondsLeft: WORK_SEC,
  running: false,
  sessionId: null,
  totals: { lecture: 0, redaction: 0 },

  refreshTotals: async () => {
    const totals = await window.api.pomodoro.totals()
    set({ totals })
  },

  setCategorie: (categorie) => {
    if (get().running) return
    set({ categorie })
  },

  start: async () => {
    if (get().running) return
    if (get().phase === 'travail' && get().sessionId == null) {
      const sessionId = await window.api.pomodoro.start(get().categorie)
      set({ sessionId })
    }
    set({ running: true })
    if (intervalId == null) {
      intervalId = setInterval(() => get()._tick(), 1000)
    }
  },

  pause: () => {
    set({ running: false })
    if (intervalId != null) {
      clearInterval(intervalId)
      intervalId = null
    }
  },

  reset: () => {
    get().pause()
    set({ phase: 'travail', secondsLeft: WORK_SEC, sessionId: null })
  },

  _tick: async () => {
    const { phase, secondsLeft } = get()
    const next = tickPomodoro({ phase, secondsLeft })
    set({ phase: next.phase, secondsLeft: next.secondsLeft })

    if (!next.phaseEnded) return

    if (next.endedPhase === 'travail') {
      const sessionId = get().sessionId
      if (sessionId != null) {
        await window.api.pomodoro.end(sessionId, WORK_SEC / 60)
        set({ sessionId: null })
        await get().refreshTotals()
      }
    } else {
      const sessionId = await window.api.pomodoro.start(get().categorie)
      set({ sessionId })
    }
  },
}))
