const STATUTS = ['a_lire', 'en_cours', 'fiche', 'cite']
const STATUT_LABELS = {
  a_lire: 'À lire',
  en_cours: 'En cours',
  fiche: 'Fiché',
  cite: 'Cité',
}

export default function SourceList({ sources, selectedId, onSelect, statutFilter, onStatutFilterChange }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={`px-3 py-1 rounded-full text-sm ${!statutFilter ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
          onClick={() => onStatutFilterChange(null)}
        >
          Tous
        </button>
        {STATUTS.map((s) => (
          <button
            key={s}
            className={`px-3 py-1 rounded-full text-sm ${statutFilter === s ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
            onClick={() => onStatutFilterChange(s)}
          >
            {STATUT_LABELS[s]}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {sources.map((source) => (
          <li key={source.id}>
            <button
              className={`w-full text-left rounded-lg px-3 py-2 ${
                selectedId === source.id ? 'bg-indigo-100' : 'bg-white hover:bg-slate-50'
              } shadow-sm`}
              onClick={() => onSelect(source.id)}
            >
              <div className="font-medium text-slate-800">{source.titre || '(sans titre)'}</div>
              <div className="text-xs text-slate-500">{STATUT_LABELS[source.statut] || source.statut}</div>
              <div className="flex gap-1 mt-1 flex-wrap">
                {(source.tags || []).map((tag) => (
                  <span key={tag} className="text-xs bg-violet-100 text-violet-700 rounded-full px-2 py-0.5">
                    {tag}
                  </span>
                ))}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
