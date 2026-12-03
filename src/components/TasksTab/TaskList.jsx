import { useEffect, useRef } from 'react'

const PHASES = ['Fiche de lecture', 'Recherche', 'Rédaction', 'Présentation orale']
const PRIORITES = ['basse', 'moyenne', 'haute']

export default function TaskList({ tasks, phaseFilter, onPhaseFilterChange, onToggleDone, onCreate, highlightedTaskId }) {
  const itemRefs = useRef({})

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
          Toutes les phases
        </button>
        {PHASES.map((p) => (
          <button
            key={p}
            className={`px-3 py-1 rounded-full text-sm ${phaseFilter === p ? 'bg-indigo-500 text-white' : 'bg-slate-100'}`}
            onClick={() => onPhaseFilterChange(p)}
          >
            {p}
          </button>
        ))}
      </div>

      <NewTaskForm phases={PHASES} priorites={PRIORITES} onCreate={onCreate} />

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
                  {task.phase} · priorité {task.priorite}
                  {task.date_echeance && ` · échéance ${task.date_echeance}`}
                </div>
              </div>
              <button
                className="text-sm px-3 py-1 rounded-full bg-emerald-100 text-emerald-700"
                onClick={() => onToggleDone(task)}
              >
                {task.statut === 'fait' ? 'Rouvrir' : 'Terminer'}
              </button>
            </li>
          ))}
      </ul>
    </div>
  )
}

function NewTaskForm({ phases, priorites, onCreate }) {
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
      <input name="titre" placeholder="Nouvelle tâche" className="flex-1 rounded border border-slate-200 p-2 text-sm" required />
      <select name="phase" className="rounded border border-slate-200 p-2 text-sm">
        {phases.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <select name="priorite" className="rounded border border-slate-200 p-2 text-sm">
        {priorites.map((p) => (
          <option key={p} value={p}>
            {p}
          </option>
        ))}
      </select>
      <input name="date_echeance" type="date" className="rounded border border-slate-200 p-2 text-sm" />
      <button className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm">Ajouter</button>
    </form>
  )
}
