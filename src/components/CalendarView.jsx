import { useState } from 'react'
import { useSettingsStore } from '../store/useSettingsStore.js'

const TYPE_COLORS = {
  deadline: 'bg-red-600',
  tache: 'bg-indigo-500',
  reunion: 'bg-amber-500',
}

const WEEKDAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

// getDay() is 0=Sunday..6=Saturday; convert to a Monday-first index (0=Monday..6=Sunday).
function mondayFirstWeekday(date) {
  return (date.getDay() + 6) % 7
}

export default function CalendarView({ deadlines, tasks, journalEntries, yearMonth, onMonthChange, onTaskClick }) {
  const [selectedDay, setSelectedDay] = useState(null)
  const t = useSettingsStore((s) => s.t)

  const deadlineTitle = (d) => {
    if (d.id === 'fiche_deadline') return t('header.ficheLabel')
    if (d.id === 'soutenance_deadline') return t('header.soutenanceLabel')
    return d.titre
  }

  const [year, month] = yearMonth.split('-').map(Number)
  const total = daysInMonth(year, month - 1)
  const leadingBlanks = mondayFirstWeekday(new Date(year, month - 1, 1))

  const changeMonth = (delta) => {
    const d = new Date(year, month - 1 + delta, 1)
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
    setSelectedDay(null)
  }

  const deadlinesByDay = {}
  for (const d of deadlines || []) {
    const [dYear, dMonth, dDay] = d.date.split('-').map(Number)
    if (dYear !== year || dMonth !== month) continue
    deadlinesByDay[dDay] = deadlinesByDay[dDay] || []
    deadlinesByDay[dDay].push(d)
  }

  const tasksByDay = {}
  for (const task of tasks || []) {
    if (!task.date_echeance) continue
    const [tYear, tMonth, tDay] = task.date_echeance.split('-').map(Number)
    if (tYear !== year || tMonth !== month) continue
    tasksByDay[tDay] = tasksByDay[tDay] || []
    tasksByDay[tDay].push(task)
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
  }

  const cells = []
  for (let i = 0; i < leadingBlanks; i++) cells.push(null)
  for (let d = 1; d <= total; d++) cells.push(d)

  const selectedDeadlines = selectedDay ? deadlinesByDay[selectedDay] || [] : []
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
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.tache}`} /> {t('calendar.tasks')}
        </span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.reunion}`} /> {t('calendar.meetings')}
        </span>
        <span className="flex items-center gap-1">
          <span className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.deadline}`} /> {t('calendar.deadlines')}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-[10px] text-slate-400 mb-1">
        {WEEKDAY_KEYS.map((key) => (
          <div key={key} className="text-center">
            {t(`calendar.weekday.${key}`)}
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
              {(deadlinesByDay[day] || []).map((d) => (
                <span key={`d${d.id}`} title={deadlineTitle(d)} className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.deadline}`} />
              ))}
              {(tasksByDay[day] || []).map((task) => (
                <span key={`t${task.id}`} title={task.titre} className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS.tache}`} />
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

          {selectedTasks.length === 0 && selectedDeadlines.length === 0 && selectedJournalEntries.length === 0 && (
            <p className="text-xs text-slate-400">{t('calendar.nothingPlanned')}</p>
          )}

          {selectedDeadlines.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {selectedDeadlines.map((d) => (
                <li key={`deadline-${d.id}`} className="text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                  <span className="text-red-700 font-medium">{deadlineTitle(d)}</span>
                </li>
              ))}
            </ul>
          )}

          {selectedTasks.length > 0 && (
            <ul className="mb-2 flex flex-col gap-1">
              {selectedTasks.map((task) => (
                <li key={`task-${task.id}`}>
                  <button
                    type="button"
                    className="text-xs flex items-center gap-2 hover:bg-indigo-50 rounded px-1 py-0.5 -mx-1 w-full text-left"
                    onClick={() => onTaskClick && onTaskClick(task.id)}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                    <span className={task.statut === 'fait' ? 'line-through text-slate-400' : 'text-slate-700'}>
                      {task.titre}
                    </span>
                    <span className="text-slate-400">({t(`tasks.phase.${task.phase}`)})</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {selectedJournalEntries.length > 0 && (
            <ul className="flex flex-col gap-1">
              {selectedJournalEntries.map((entry) => (
                <li key={`journal-${entry.id}`} className="text-xs flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1" />
                  <span className="text-slate-700">{(entry.contenu || '').slice(0, 100)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
