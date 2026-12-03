import { test, expect } from 'vitest'
import { tickPomodoro, WORK_SEC, BREAK_SEC } from '../../src/lib/pomodoroMachine.js'

test('ticking with time left just decrements and reports no phase change', () => {
  const next = tickPomodoro({ phase: 'travail', secondsLeft: 5 })
  expect(next).toEqual({ phase: 'travail', secondsLeft: 4, phaseEnded: false, endedPhase: null })
})

test('work phase reaching zero switches to break and reports the ended phase', () => {
  const next = tickPomodoro({ phase: 'travail', secondsLeft: 1 })
  expect(next).toEqual({ phase: 'pause', secondsLeft: BREAK_SEC, phaseEnded: true, endedPhase: 'travail' })
})

test('break phase reaching zero switches back to work and reports the ended phase', () => {
  const next = tickPomodoro({ phase: 'pause', secondsLeft: 1 })
  expect(next).toEqual({ phase: 'travail', secondsLeft: WORK_SEC, phaseEnded: true, endedPhase: 'pause' })
})

test('alternates work/break indefinitely across many consecutive cycles', () => {
  let state = { phase: 'travail', secondsLeft: WORK_SEC }
  const phasesEndedInOrder = []
  // Simulate 3 full work+break cycles tick by tick.
  for (let cycle = 0; cycle < 3; cycle++) {
    for (let i = 0; i < WORK_SEC; i++) {
      state = tickPomodoro(state)
      if (state.phaseEnded) phasesEndedInOrder.push(state.endedPhase)
    }
    for (let i = 0; i < BREAK_SEC; i++) {
      state = tickPomodoro(state)
      if (state.phaseEnded) phasesEndedInOrder.push(state.endedPhase)
    }
  }
  expect(phasesEndedInOrder).toEqual(['travail', 'pause', 'travail', 'pause', 'travail', 'pause'])
})
