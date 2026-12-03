import { useState } from 'react'

const TYPE_COLORS = {
  deadline: 'bg-red-600',
  jalon: 'bg-violet-500',
  tache: 'bg-indigo-500',
  reunion: 'bg-amber-500',
}

const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

// getDay() is 0=Sunday..6=Saturday; convert to a Monday-first index (0=Monday..6=Sunday).
function mondayFirstWeekday(date) {
  return (date.getDay() + 6) % 7
}

export default function CalendarView({
  milestones,
  tasks,
  journalEntries,
  yearMonth,
  onMonthChange,
  onAddMilestone,
  onTaskClick,
}) {
  const [selectedDay, setSelectedDay] = useState(null)
  const [newMilestoneTitre, setNewMilestoneTitre] = useState('')

  const [year, month] = yearMonth.split('-').map(Number)
  const total = daysInMonth(year, month - 1)
  const leadingBlanks = mondayFirstWeekday(new Date(year, month - 1, 1))

  const changeMonth = (delta) => {
    const d = new Date(year, month - 1 + delta, 1)
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    setSelectedDay(null)
  }

  const milestonesByDay = {}
  for (const m of milestones || []) {
    const day = Number(m.date.split('-')[2])
    milestonesByDay[day] = milestonesByDay[day] || []
    milestonesByDay[day].push(m)
  }

  const tasksByDay = {}
  for (const t of tasks || []) {
    if (!t.date_echeance) continue
    const [tYear, tMonth, tDay] = t.date_echeance.split('-').map(Number)
    if (tYear !== year || tMonth !== month) continue
    tasksByDay[tDay] = tasksByDay[tDay] || []
    tasksByDay[tDay].push(t)
  }

  const journalByDay = {}
  for (const entry of journalEntries || []) {
    const [eYear, eMonth, eDay] = entry.date.split('-').map(Number)
    if (eYear !== year || eMonth !== month) continue
    journalByDay[eDay] = journalByDay[eDay] || []
    journalByDay[eDay].push(entry)
  }

  const handleDayClick = (day) => {
    setSelectedDay(day === selectedDay ? null : day)
    setNewMilestoneTitre('')
  }

  const submitMilestone = (e) => {
    e.preventDefault()
    if (!newMilestoneTitre.trim()) return
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    onAddMilestone({ titre: newMilestoneTitre.trim(), date: dateStr, type: 'jalon' })
    setNewMilestoneTitre('')
  }

  const cells = []
  for (let i = 0; i < leadingBlanks; i++) cells.push(null)
  for (let d = 1; d <= total; d++) cells.push(d)

  const selectedMilestones = selectedDay ? milestonesByDay[selectedDay] || [] : []
  const selectedTasks = selectedDay ? tasksByDay[selectedDay] || [] : []
  const selectedJournalEntries = selectedDay ? journalByDay[selectedDay] || [] : []

  return (
    <div className="bg-white rounded-xl shadow-sm p-4">
      <div className="flex items-center justify-between mb-2">
        <button className="px-2 py-1 rounded bg-slate-100" onClick={() => changeMonth(-1)}>
          ‹
        </button>
        <span className="font-semibold text-slate-700">{yearMonth}</span>
        <button className="px-2 py-1 rounded bg-slate-100" onClick={() => changeMonth(1)}>
          ›
        </button>
      </div>

      <div className="flex flex-wrap gap-3 text-[10px] text-slate-500 mb-2">
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.tache}`} /> Tâches
        </span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.reunion}`} /> Réunions
        </span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.jalon}`} /> Jalons
        </span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.deadline}`} /> Échéances
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-[10px] text-slate-400 mb-1">
        {WEEKDAY_LABELS.map((label) => (
          <div key={label} className="text-center">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-xs">
        {cells.map((day, i) => (
          <button
            key={i}
            type="button"
            className={`aspect-square rounded flex flex-col items-center justify-center ${
              day ? 'hover:bg-indigo-50' : ''
            } ${day === selectedDay ? 'bg-indigo-100' : ''}`}
            disabled={!day}
            onClick={() => day && handleDayClick(day)}
          >
            <span>{day || ''}</span>
            <div className="flex gap-0.5 mt-0.5 flex-wrap justify-center max-w-full">
              {(milestonesByDay[day] || []).map((m) => (
                <span key={`m${m.id}`} title={m.titre} className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS[m.type] || TYPE_COLORS.jalon}`} />
              ))}
              {(tasksByDay[day] || []).map((t) => (
                <span key={`t${t.id}`} title={t.titre} className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.tache}`} />
              ))}
              {(journalByDay[day] || []).map((entry) => (
                <span
                  key={`j${entry.id}`}
                  title={(entry.contenu || '').slice(0, 60)}
                  className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.reunion}`}
                />
              ))}
            </div>
          </button>
        ))}
      </div>

      {selectedDay && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="text-sm font-medium text-slate-700 mb-2">
            {year}-{String(month).padStart(2, '0')}-{String(selectedDay).padStart(2, '0')}
          </p>

          {selectedTasks.length === 0 && selectedMilestones.length === 0 && selectedJournalEntries.length === 0 && (
            <p className="text-xs text-slate-400 mb-2">Rien de prévu ce jour-là.</p>
          )}

          {selectedTasks.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {selectedTasks.map((t) => (
                <li key={`task-${t.id}`}>
                  <button
                    type="button"
                    className="text-xs flex items-center gap-2 hover:bg-indigo-50 rounded px-1 py-0.5 -mx-1 w-full text-left"
                    onClick={() => onTaskClick && onTaskClick(t.id)}
                    title="Voir cette tâche dans la liste"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span className={t.statut === 'fait' ? 'line-through text-slate-400' : 'text-slate-700'}>{t.titre}</span>
                    <span className="text-slate-400">({t.phase})</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {selectedJournalEntries.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {selectedJournalEntries.map((entry) => (
                <li key={`journal-${entry.id}`} className="text-xs flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1" />
                  <span className="text-slate-700">{(entry.contenu || '').slice(0, 100)}</span>
                </li>
              ))}
            </ul>
          )}

          {selectedMilestones.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {selectedMilestones.map((m) => (
                <li key={`milestone-${m.id}`} className="text-xs flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS[m.type] || TYPE_COLORS.jalon}`} />
                  <span className={m.type === 'deadline' ? 'text-red-700 font-medium' : 'text-slate-700'}>{m.titre}</span>
                </li>
              ))}
            </ul>
          )}

          {onAddMilestone && (
            <form className="flex gap-2" onSubmit={submitMilestone}>
              <input
                className="flex-1 rounded border border-slate-200 p-1 text-xs"
                placeholder="Ajouter un jalon ce jour-là"
                value={newMilestoneTitre}
                onChange={(e) => setNewMilestoneTitre(e.target.value)}
              />
              <button className="px-2 py-1 rounded bg-violet-500 text-white text-xs">Ajouter</button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
