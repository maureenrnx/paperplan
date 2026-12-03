import { useState } from 'react'

const TYPE_COLORS = {
  deadline: 'bg-corail-500',
  jalon: 'bg-violet-500',
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

export default function CalendarView({ milestones, yearMonth, onMonthChange, onAddMilestone }) {
  const [year, month] = yearMonth.split('-').map(Number)
  const total = daysInMonth(year, month - 1)
  const firstWeekday = new Date(year, month - 1, 1).getDay()

  const changeMonth = (delta) => {
    const d = new Date(year, month - 1 + delta, 1)
    onMonthChange(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`)
  }

  const milestonesByDay = {}
  for (const m of milestones) {
    const day = Number(m.date.split('-')[2])
    milestonesByDay[day] = milestonesByDay[day] || []
    milestonesByDay[day].push(m)
  }

  const handleDayClick = (day) => {
    const titre = window.prompt('Titre du jalon ?')
    if (!titre) return
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    onAddMilestone({ titre, date: dateStr, type: 'jalon' })
  }

  const cells = []
  for (let i = 0; i < firstWeekday; i++) cells.push(null)
  for (let d = 1; d <= total; d++) cells.push(d)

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
      <div className="grid grid-cols-7 gap-1 text-xs">
        {cells.map((day, i) => (
          <button
            key={i}
            className={`aspect-square rounded flex flex-col items-center justify-center ${
              day ? 'hover:bg-indigo-50' : ''
            }`}
            disabled={!day}
            onClick={() => day && handleDayClick(day)}
          >
            <span>{day || ''}</span>
            <div className="flex gap-0.5 mt-0.5">
              {(milestonesByDay[day] || []).map((m) => (
                <span
                  key={m.id}
                  title={m.titre}
                  className={`w-1.5 h-1.5 rounded-full ${TYPE_COLORS[m.type] || 'bg-emerald-500'}`}
                />
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
