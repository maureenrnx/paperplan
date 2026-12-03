import { useState } from 'react'
import { useSettingsStore } from '../store/useSettingsStore.js'

export default function DeleteButton({ onConfirm, className = '' }) {
  const [confirming, setConfirming] = useState(false)
  const t = useSettingsStore((s) => s.t)

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-1 text-xs shrink-0">
        <button
          type="button"
          className="px-2 py-1 rounded bg-red-600 text-white"
          onClick={(e) => {
            e.stopPropagation()
            onConfirm()
          }}
        >
          {t('imrad.confirm')}
        </button>
        <button
          type="button"
          className="px-2 py-1 rounded bg-slate-100"
          onClick={(e) => {
            e.stopPropagation()
            setConfirming(false)
          }}
        >
          {t('header.cancel')}
        </button>
      </span>
    )
  }

  return (
    <button
      type="button"
      className={`text-slate-400 hover:text-red-600 shrink-0 ${className}`}
      onClick={(e) => {
        e.stopPropagation()
        setConfirming(true)
      }}
      title={t('imrad.delete')}
      aria-label={t('imrad.delete')}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6" />
        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
        <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      </svg>
    </button>
  )
}
