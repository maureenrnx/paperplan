import { useState } from 'react'
import { useSettingsStore } from '../../store/useSettingsStore.js'

const STATUTS = ['a_commencer', 'brouillon', 'en_cours', 'relecture_promoteur', 'valide']

const STATUT_COLORS = {
  a_commencer: 'bg-slate-100 text-slate-600',
  brouillon: 'bg-corail-100 text-corail-700',
  en_cours: 'bg-indigo-100 text-indigo-700',
  relecture_promoteur: 'bg-violet-100 text-violet-700',
  valide: 'bg-emerald-100 text-emerald-700',
}

const DOC_TYPE_COLORS = {
  fiche_lecture: 'bg-amber-100 text-amber-700',
  article: 'bg-indigo-100 text-indigo-700',
}

export default function ImradCard({ section, onStatusChange, onWordCountChange, onTargetChange, onNameChange, onDocumentTypeChange, onDelete }) {
  const t = useSettingsStore((s) => s.t)
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(section.nom)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const pct = section.mots_objectif > 0
    ? Math.min(100, Math.round((section.mots_actuels / section.mots_objectif) * 100))
    : 0

  const saveName = () => {
    const trimmed = nameDraft.trim()
    if (trimmed && trimmed !== section.nom) onNameChange(section.id, trimmed)
    setEditingName(false)
  }

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        {editingName ? (
          <input
            autoFocus
            className="font-semibold text-slate-800 rounded border border-slate-200 px-2 py-0.5 flex-1 min-w-0"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName()
              if (e.key === 'Escape') {
                setNameDraft(section.nom)
                setEditingName(false)
              }
            }}
          />
        ) : (
          <h3
            className="font-semibold text-slate-800 cursor-text hover:bg-slate-50 rounded px-1 -mx-1 truncate"
            onClick={() => setEditingName(true)}
            title={section.nom}
          >
            {section.nom}
          </h3>
        )}
        <select
          className={`text-sm rounded-full px-3 py-1 border-0 shrink-0 ${STATUT_COLORS[section.statut] || 'bg-slate-100'}`}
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

      <select
        className={`self-start text-xs rounded-full px-2 py-0.5 border-0 ${DOC_TYPE_COLORS[section.document_type] || 'bg-slate-100'}`}
        value={section.document_type}
        onChange={(e) => onDocumentTypeChange(section.id, e.target.value)}
      >
        <option value="fiche_lecture">{t('imrad.docType.fiche_lecture')}</option>
        <option value="article">{t('imrad.docType.article')}</option>
      </select>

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

      <div className="flex justify-end">
        {confirmingDelete ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500">{t('imrad.confirmDelete')}</span>
            <button className="px-2 py-1 rounded bg-red-600 text-white" onClick={() => onDelete(section.id)}>
              {t('imrad.confirm')}
            </button>
            <button className="px-2 py-1 rounded bg-slate-100" onClick={() => setConfirmingDelete(false)}>
              {t('header.cancel')}
            </button>
          </div>
        ) : (
          <button
            className="text-xs text-slate-400 hover:text-red-600"
            onClick={() => setConfirmingDelete(true)}
          >
            {t('imrad.delete')}
          </button>
        )}
      </div>
    </div>
  )
}
