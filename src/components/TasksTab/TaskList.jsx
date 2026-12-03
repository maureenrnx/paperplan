import { useEffect, useRef } from 'react'
import { useSettingsStore } from '../../store/useSettingsStore.js'
import DeleteButton from '../DeleteButton.jsx'

const PHASES = ['fiche_lecture', 'recherche', 'redaction', 'presentation_orale']
const PRIORITES = ['basse', 'moyenne', 'haute']

export default function TaskList({ tasks, phaseFilter, onPhaseFilterChange, onToggleDone, onCreate, onDelete, highlightedTaskId }) {
  const itemRefs = useRef({})
  const t = useSettingsStore((s) => s.t)

  useEffect(() => {
    if (highlightedTaskId != null) {
      itemRefs.current[highlightedTaskId]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [highlightedTaskId])

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          className={`px-3 py-1 rounded-full text-sm ${!phaseFilter ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
          onClick={() => onPhaseFilterChange(null)}
        >
          {t('tasks.allPhases')}
        </button>
        {PHASES.map((p) => (
          <button
            key={p}
            className={`px-3 py-1 rounded-full text-sm ${phaseFilter === p ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
            onClick={() => onPhaseFilterChange(p)}
          >
            {t(`tasks.phase.${p}`)}
          </button>
        ))}
      </div>

      <NewTaskForm phases={PHASES} priorites={PRIORITES} onCreate={onCreate} t={t} />

      <ul className="flex flex-col gap-2">
        {tasks
          .slice()
          .sort((a, b) => PRIORITES.indexOf(b.priorite) - PRIORITES.indexOf(a.priorite))
          .map((task) => (
            <li
              key={task.id}
              ref={(el) => (itemRefs.current[task.id] = el)}
              className={`bg-white rounded-lg shadow-sm p-3 flex items-center justify-between transition-shadow ${
                task.id === highlightedTaskId ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              <div>
                <div className={`font-medium ${task.statut === 'fait' ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                  {task.titre}
                </div>
                <div className="text-xs text-slate-500">
                  {t(`tasks.phase.${task.phase}`)} · {t('tasks.priorityLabel')} {t(`tasks.priority.${task.priorite}`)}
                  {task.date_echeance && ` · ${t('tasks.deadlineLabel')} ${task.date_echeance}`}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  className="text-sm px-3 py-1 rounded-full bg-emerald-100 text-emerald-700"
                  onClick={() => onToggleDone(task)}
                >
                  {task.statut === 'fait' ? t('tasks.reopen') : t('tasks.done')}
                </button>
                <DeleteButton onConfirm={() => onDelete(task.id)} />
              </div>
            </li>
          ))}
      </ul>
    </div>
  )
}

function NewTaskForm({ phases, priorites, onCreate, t }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    const form = e.target
    onCreate({
      titre: form.titre.value,
      phase: form.phase.value,
      priorite: form.priorite.value,
      date_echeance: form.date_echeance.value || null,
    })
    form.reset()
  }

  return (
    <form className="flex flex-wrap gap-2 items-end" onSubmit={handleSubmit}>
      <input
        name="titre"
        placeholder={t('tasks.newTaskPlaceholder')}
        className="flex-1 rounded border border-slate-200 p-2 text-sm"
        required
      />
      <select name="phase" className="rounded border border-slate-200 p-2 text-sm">
        {phases.map((p) => (
          <option key={p} value={p}>
            {t(`tasks.phase.${p}`)}
          </option>
        ))}
      </select>
      <select name="priorite" className="rounded border border-slate-200 p-2 text-sm">
        {priorites.map((p) => (
          <option key={p} value={p}>
            {t(`tasks.priority.${p}`)}
          </option>
        ))}
      </select>
      <input name="date_echeance" type="date" className="rounded border border-slate-200 p-2 text-sm" />
      <button className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm">{t('tasks.add')}</button>
    </form>
  )
}
