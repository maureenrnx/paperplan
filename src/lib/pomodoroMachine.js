export const WORK_SEC = 25 * 60
export const BREAK_SEC = 5 * 60

export function tickPomodoro(state) {
  if (state.secondsLeft > 1) {
    return { phase: state.phase, secondsLeft: state.secondsLeft - 1, phaseEnded: false, endedPhase: null }
  }
  const endedPhase = state.phase
  const nextPhase = endedPhase === 'travail' ? 'pause' : 'travail'
  const nextSeconds = nextPhase === 'travail' ? WORK_SEC : BREAK_SEC
  return { phase: nextPhase, secondsLeft: nextSeconds, phaseEnded: true, endedPhase }
}
