import { useEffect, useState } from 'react'

const FIELDS = [
  ['problematique', 'Problématique'],
  ['methodologie', 'Méthodologie'],
  ['resultats_cles', 'Résultats clés'],
  ['limites', 'Limites / Critiques'],
]

const STATUTS = [
  ['a_lire', 'À lire'],
  ['en_cours', 'En cours'],
  ['fiche', 'Fiché'],
  ['cite', 'Cité'],
]

export default function SourceForm({ source, onSave, onCancel }) {
  const [draft, setDraft] = useState(source)
  const [tagsText, setTagsText] = useState((source.tags || []).join(', '))

  useEffect(() => {
    setDraft(source)
    setTagsText((source.tags || []).join(', '))
  }, [source])

  const update = (field, value) => setDraft((d) => ({ ...d, [field]: value }))

  const updateTags = (value) => {
    setTagsText(value)
    update(
      'tags',
      value
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    )
  }

  const addCitation = () =>
    update('citations_extraits', [...(draft.citations_extraits || []), { texte: '', page: '' }])

  const updateCitation = (index, field, value) => {
    const next = [...(draft.citations_extraits || [])]
    next[index] = { ...next[index], [field]: value }
    update('citations_extraits', next)
  }

  const save = () => onSave(draft)

  return (
    <div className="flex-1 flex flex-col gap-3 overflow-auto">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Titre</span>
        <input
          className="rounded border border-slate-200 p-2"
          value={draft.titre || ''}
          onChange={(e) => update('titre', e.target.value)}
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Auteurs</span>
          <input
            className="rounded border border-slate-200 p-2"
            value={draft.auteurs || ''}
            onChange={(e) => update('auteurs', e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Année</span>
          <input
            type="number"
            className="rounded border border-slate-200 p-2"
            value={draft.annee || ''}
            onChange={(e) => update('annee', Number(e.target.value) || null)}
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Statut</span>
          <select
            className="rounded border border-slate-200 p-2"
            value={draft.statut}
            onChange={(e) => update('statut', e.target.value)}
          >
            {STATUTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">Tags (séparés par des virgules)</span>
          <input
            className="rounded border border-slate-200 p-2"
            value={tagsText}
            onChange={(e) => updateTags(e.target.value)}
          />
        </label>
      </div>

      {FIELDS.map(([field, label]) => (
        <label key={field} className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-slate-700">{label}</span>
          <textarea
            className="rounded border border-slate-200 p-2"
            rows={2}
            value={draft[field] || ''}
            onChange={(e) => update(field, e.target.value)}
          />
        </label>
      ))}

      <div>
        <div className="flex items-center justify-between">
          <span className="font-medium text-slate-700 text-sm">Citations & Passages clés</span>
          <button className="text-sm text-indigo-600" onClick={addCitation}>
            + Ajouter
          </button>
        </div>
        {(draft.citations_extraits || []).map((c, i) => (
          <div key={i} className="flex gap-2 mt-1">
            <input
              className="flex-1 rounded border border-slate-200 p-1 text-sm"
              placeholder="Extrait"
              value={c.texte}
              onChange={(e) => updateCitation(i, 'texte', e.target.value)}
            />
            <input
              className="w-16 rounded border border-slate-200 p-1 text-sm"
              placeholder="p."
              value={c.page}
              onChange={(e) => updateCitation(i, 'page', e.target.value)}
            />
          </div>
        ))}
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Clé de citation</span>
        <input
          className="rounded border border-slate-200 p-2"
          value={draft.cle_citation || ''}
          onChange={(e) => update('cle_citation', e.target.value)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-slate-700">Code BibTeX</span>
        <textarea
          className="rounded border border-slate-200 p-2 font-mono text-xs"
          rows={4}
          value={draft.bibtex || ''}
          onChange={(e) => update('bibtex', e.target.value)}
        />
      </label>

      <div className="flex gap-2">
        <button className="px-4 py-2 rounded-lg bg-indigo-500 text-white" onClick={save}>
          Enregistrer la fiche
        </button>
        <button type="button" className="px-4 py-2 rounded-lg bg-slate-100 text-slate-600" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </div>
  )
}
