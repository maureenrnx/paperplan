const STATUT_LABELS = {
  a_lire: 'À lire',
  en_cours: 'En cours',
  fiche: 'Fiché',
  cite: 'Cité',
}

const STATUT_COLORS = {
  a_lire: 'bg-slate-100 text-slate-600',
  en_cours: 'bg-indigo-100 text-indigo-700',
  fiche: 'bg-emerald-100 text-emerald-700',
  cite: 'bg-violet-100 text-violet-700',
}

const FIELDS = [
  ['problematique', 'Problématique'],
  ['methodologie', 'Méthodologie'],
  ['resultats_cles', 'Résultats clés'],
  ['limites', 'Limites / Critiques'],
]

function Section({ label, children }) {
  return (
    <div>
      <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">{label}</h4>
      {children}
    </div>
  )
}

export default function SourceView({ source, onEdit }) {
  const hasAnyNote = FIELDS.some(([field]) => source[field])

  return (
    <div className="flex-1 flex flex-col gap-4 overflow-auto">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 leading-snug">{source.titre || '(sans titre)'}</h3>
        <div className="flex flex-wrap items-center gap-2 mt-2 text-sm text-slate-600">
          <span>{source.auteurs || 'Auteurs inconnus'}</span>
          {source.annee && <span className="text-slate-400">· {source.annee}</span>}
          <span className={`text-xs rounded-full px-2 py-0.5 ${STATUT_COLORS[source.statut] || 'bg-slate-100'}`}>
            {STATUT_LABELS[source.statut] || source.statut}
          </span>
        </div>
        {(source.tags || []).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {source.tags.map((tag) => (
              <span key={tag} className="text-xs bg-violet-100 text-violet-700 rounded-full px-2 py-0.5">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {hasAnyNote ? (
        <div className="flex flex-col gap-3">
          {FIELDS.map(([field, label]) =>
            source[field] ? (
              <Section key={field} label={label}>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{source[field]}</p>
              </Section>
            ) : null
          )}
        </div>
      ) : (
        <p className="text-sm text-slate-400 italic">Pas encore de fiche de lecture — cliquez sur Modifier pour la remplir.</p>
      )}

      {(source.citations_extraits || []).length > 0 && (
        <Section label="Citations & Passages clés">
          <ul className="flex flex-col gap-1">
            {source.citations_extraits.map((c, i) => (
              <li key={i} className="text-sm text-slate-700">
                <span className="italic">« {c.texte} »</span>
                {c.page && <span className="text-slate-400"> (p. {c.page})</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {(source.cle_citation || source.bibtex) && (
        <Section label="Citation BibTeX">
          <div className="bg-slate-50 rounded-lg p-3 flex flex-col gap-1">
            {source.cle_citation && (
              <span className="text-sm font-mono text-indigo-700">{source.cle_citation}</span>
            )}
            {source.bibtex && (
              <pre className="text-xs font-mono text-slate-600 whitespace-pre-wrap">{source.bibtex}</pre>
            )}
          </div>
        </Section>
      )}

      <button
        className="self-start px-4 py-2 rounded-lg bg-indigo-500 text-white mt-auto"
        onClick={onEdit}
      >
        Modifier la fiche
      </button>
    </div>
  )
}
