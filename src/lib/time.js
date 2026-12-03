export function formatCountdown(targetDateISO, nowISO) {
  const target = new Date(targetDateISO)
  const now = new Date(nowISO)
  const days = Math.max(0, Math.ceil((target - now) / 86400000))
  const label = days === 0 ? "Échéance dépassée" : `${days} jour${days > 1 ? 's' : ''} restant${days > 1 ? 's' : ''}`
  return { days, label }
}
