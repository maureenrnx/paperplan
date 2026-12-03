import { useEffect, useState } from 'react'
import JournalEntryForm from './JournalEntryForm.jsx'
import CalendarWidget from '../CalendarWidget.jsx'
import DeleteButton from '../DeleteButton.jsx'
import { useSettingsStore } from '../../store/useSettingsStore.js'

export default function JournalTab() {
  const [entries, setEntries] = useState([])
  const [convertingId, setConvertingId] = useState(null)
  const [taskTitre, setTaskTitre] = useState('')
  const t = useSettingsStore((s) => s.t)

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

  const startConvert = (entry) => {
    const firstLine = (entry.contenu || '').split('\n')[0].slice(0, 120)
    setConvertingId(entry.id)
    setTaskTitre(firstLine)
  }

  const confirmConvert = async (entry) => {
    if (!taskTitre.trim()) return
    await window.api.tasks.create({
      titre: taskTitre.trim(),
      phase: 'redaction',
      priorite: 'moyenne',
      source_note_id: entry.id,
    })
    setConvertingId(null)
    setTaskTitre('')
  }

  const handleDelete = async (id) => {
    await window.api.journal.delete(id)
    await refresh()
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-slate-800">{t('journal.title')}</h2>
        <JournalEntryForm onCreate={handleCreate} />
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.id} className="bg-white rounded-xl shadow-sm p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-indigo-600">{entry.date}</span>
                <div className="flex items-center gap-2">
                  <button
                    className="text-sm px-3 py-1 rounded-full bg-violet-100 text-violet-700"
                    onClick={() => startConvert(entry)}
                  >
                    {t('journal.convertToTask')}
                  </button>
                  <DeleteButton onConfirm={() => handleDelete(entry.id)} />
                </div>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap mt-2">{entry.contenu}</p>

              {convertingId === entry.id && (
                <div className="flex gap-2 mt-3 border-t border-slate-100 pt-3">
                  <input
                    className="flex-1 rounded border border-slate-200 p-2 text-sm"
                    value={taskTitre}
                    onChange={(e) => setTaskTitre(e.target.value)}
                    autoFocus
                  />
                  <button
                    className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm"
                    onClick={() => confirmConvert(entry)}
                  >
                    {t('journal.createTask')}
                  </button>
                  <button
                    className="px-3 py-2 rounded-lg bg-slate-100 text-sm"
                    onClick={() => setConvertingId(null)}
                  >
                    {t('journal.cancel')}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <CalendarWidget />
      </div>
    </div>
  )
}
