import { t } from './i18n.js'

export function formatCountdown(targetDateISO, nowISO, lang = 'fr') {
  const target = new Date(targetDateISO)
  const now = new Date(nowISO)
  const days = Math.max(0, Math.ceil((target - now) / 86400000))
  const label =
    days === 0
      ? t('countdown.overdue', lang)
      : `${days} ${days > 1 ? t('countdown.daysRemaining', lang) : t('countdown.dayRemaining', lang)}`
  return { days, label }
}

export function timerColor(elapsedSec, targetSec) {
  if (elapsedSec < 0.8 * targetSec) return 'green'
  if (elapsedSec < targetSec) return 'orange'
  return 'red'
}
