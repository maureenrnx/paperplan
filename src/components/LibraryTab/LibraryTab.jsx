import { useEffect, useState } from 'react'
import SourceList from './SourceList.jsx'
import SourceSplitView from './SourceSplitView.jsx'
import { useSettingsStore } from '../../store/useSettingsStore.js'

export default function LibraryTab() {
  const [sources, setSources] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [statutFilter, setStatutFilter] = useState(null)
  const t = useSettingsStore((s) => s.t)

  const refresh = async () => {
    const list = await window.api.sources.list(statutFilter ? { statut: statutFilter } : undefined)
    setSources(list)
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statutFilter])

  const selected = sources.find((s) => s.id === selectedId) || null

  const importNewSource = async () => {
    try {
      const filePath = await window.api.dialog.openPdf()
      if (!filePath) return
      const titre = filePath.split('/').pop().replace(/\.pdf$/i, '')
      const id = await window.api.sources.create({ titre, statut: 'a_lire' })
      await window.api.sources.importPdf(id, filePath)
      await refresh()
      setSelectedId(id)
    } catch (err) {
      window.alert(`${t('library.importFailed')}: ${err.message || err}`)
    }
  }

  const handleSave = async (draft) => {
    try {
      await window.api.sources.update(draft.id, draft)
      await refresh()
    } catch (err) {
      window.alert(`${t('library.saveFailed')}: ${err.message || err}`)
    }
  }

  const handleDelete = async (id) => {
    await window.api.sources.delete(id)
    if (selectedId === id) setSelectedId(null)
    await refresh()
  }

  const exportBib = async () => {
    try {
      const content = await window.api.sources.exportBibtex()
      try {
        await navigator.clipboard.writeText(content)
      } catch {
        // clipboard may be unavailable; saving to file still works below
      }
      await window.api.dialog.saveBibtex(content)
    } catch (err) {
      window.alert(`${t('library.exportFailed')}: ${err.message || err}`)
    }
  }

  return (
    <div className="p-6 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-800">{t('library.title')}</h2>
        <div className="flex gap-2">
          <button className="px-4 py-2 rounded-lg bg-emerald-500 text-white" onClick={importNewSource}>
            {t('library.importPdf')}
          </button>
          <button className="px-4 py-2 rounded-lg bg-violet-500 text-white" onClick={exportBib}>
            {t('library.exportBib')}
          </button>
        </div>
      </div>
      <div className="flex gap-4 flex-1 min-h-0">
        <div className="w-80 overflow-auto">
          <SourceList
            sources={sources}
            selectedId={selectedId}
            onSelect={setSelectedId}
            statutFilter={statutFilter}
            onStatutFilterChange={setStatutFilter}
            onDelete={handleDelete}
          />
        </div>
        {selected && <SourceSplitView source={selected} onSave={handleSave} />}
      </div>
    </div>
  )
}
