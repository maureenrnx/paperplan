import { useEffect, useState } from 'react'
import JournalEntryForm from './JournalEntryForm.jsx'

export default function JournalTab() {
  const [entries, setEntries] = useState([])

  const refresh = async () => {
    const list = await window.api.journal.list()
    setEntries(list)
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleCreate = async (data) => {
    await window.api.journal.create(data)
    await refresh()
  }

  const handleConvertToTask = async (entry) => {
    const firstLine = (entry.contenu || '').split('\n')[0].slice(0, 120)
    const titre = window.prompt('Titre de la tâche ?', firstLine)
    if (!titre) return
    await window.api.tasks.create({
      titre,
      phase: 'Rédaction',
      priorite: 'moyenne',
      source_note_id: entry.id,
    })
  }

  return (
    <div className="p-6 flex flex-col gap-4 max-w-2xl">
      <h2 className="text-xl font-semibold text-slate-800">Journal de bord & Réunions Promoteur</h2>
      <JournalEntryForm onCreate={handleCreate} />
      <ul className="flex flex-col gap-3">
        {entries.map((entry) => (
          <li key={entry.id} className="bg-white rounded-xl shadow-sm p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-indigo-600">{entry.date}</span>
              <button
                className="text-sm px-3 py-1 rounded-full bg-violet-100 text-violet-700"
                onClick={() => handleConvertToTask(entry)}
              >
                Convertir en tâche
              </button>
            </div>
            <p className="text-slate-700 whitespace-pre-wrap mt-2">{entry.contenu}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
