import { useSettingsStore } from '../../store/useSettingsStore.js'
import DeleteButton from '../DeleteButton.jsx'

const STATUTS = ['a_lire', 'en_cours', 'fiche', 'cite']

export default function SourceList({ sources, selectedId, onSelect, statutFilter, onStatutFilterChange, onDelete }) {
  const t = useSettingsStore((s) => s.t)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={`px-3 py-1 rounded-full text-sm ${!statutFilter ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
          onClick={() => onStatutFilterChange(null)}
        >
          {t('library.statusAll')}
        </button>
        {STATUTS.map((s) => (
          <button
            key={s}
            className={`px-3 py-1 rounded-full text-sm ${statutFilter === s ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
            onClick={() => onStatutFilterChange(s)}
          >
            {t(`library.status.${s}`)}
          </button>
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {sources.map((source) => (
          <li key={source.id}>
            <div
              role="button"
              tabIndex={0}
              className={`w-full text-left rounded-lg px-3 py-2 flex items-start justify-between gap-2 cursor-pointer ${
                selectedId === source.id ? 'bg-indigo-100' : 'bg-white hover:bg-slate-50'
              } shadow-sm`}
              onClick={() => onSelect(source.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelect(source.id)
              }}
            >
              <div className="min-w-0">
                <div className="font-medium text-slate-800">{source.titre || t('source.untitled')}</div>
                <div className="text-xs text-slate-500">{t(`library.status.${source.statut}`)}</div>
                <div className="flex gap-1 mt-1 flex-wrap">
                  {(source.tags || []).map((tag) => (
                    <span key={tag} className="text-xs bg-violet-100 text-violet-700 rounded-full px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <DeleteButton onConfirm={() => onDelete(source.id)} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
