import { formatCountdown } from '../lib/time.js'

export default function Countdown({ label, targetDateISO }) {
  const { days, label: countdownLabel } = formatCountdown(targetDateISO, new Date().toISOString())

  return (
    <div className="flex flex-col items-center px-3">
      <span className="text-xs text-slate-500">{label}</span>
      <span className="text-lg font-semibold text-corail-600">{days}j</span>
      <span className="text-[10px] text-slate-400">{countdownLabel}</span>
    </div>
  )
}
