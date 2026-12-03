import { useSettingsStore } from '../../store/useSettingsStore.js'

const STATUTS = ['a_commencer', 'brouillon', 'en_cours', 'relecture_promoteur', 'valide']

const STATUT_COLORS = {
  a_commencer: 'bg-slate-100 text-slate-600',
  brouillon: 'bg-corail-100 text-corail-700',
  en_cours: 'bg-indigo-100 text-indigo-700',
  relecture_promoteur: 'bg-violet-100 text-violet-700',
  valide: 'bg-emerald-100 text-emerald-700',
}

export default function ImradCard({ section, onStatusChange, onWordCountChange, onTargetChange }) {
  const t = useSettingsStore((s) => s.t)
  const pct = section.mots_objectif > 0
    ? Math.min(100, Math.round((section.mots_actuels / section.mots_objectif) * 100))
    : 0

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">{section.nom}</h3>
        <select
          className={`text-sm rounded-full px-3 py-1 border-0 ${STATUT_COLORS[section.statut] || 'bg-slate-100'}`}
          value={section.statut}
          onChange={(e) => onStatusChange(section.id, e.target.value)}
        >
          {STATUTS.map((s) => (
            <option key={s} value={s}>
              {t(`imrad.status.${s}`)}
            </option>
          ))}
        </select>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          className="w-24 rounded border border-slate-200 px-2 py-1 text-sm"
          value={section.mots_actuels}
          onChange={(e) => onWordCountChange(section.id, Number(e.target.value))}
        />
        <span className="text-sm text-slate-500">/</span>
        <input
          type="number"
          className="w-24 rounded border border-slate-200 px-2 py-1 text-sm"
          value={section.mots_objectif}
          onChange={(e) => onTargetChange(section.id, Number(e.target.value))}
        />
        <span className="text-sm text-slate-500">{t('imrad.wordsObjective')}</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full bg-indigo-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
