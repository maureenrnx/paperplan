import { useEffect, useState } from 'react'
import CalendarView from './CalendarView.jsx'
import { DEFAULT_FICHE_DEADLINE, DEFAULT_SOUTENANCE_DEADLINE } from '../lib/deadlines.js'

function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function CalendarWidget({ tasks: externalTasks, onTaskClick }) {
  const [yearMonth, setYearMonth] = useState(currentYearMonth())
  const [deadlines, setDeadlines] = useState([])
  const [tasks, setTasks] = useState([])
  const [journalEntries, setJournalEntries] = useState([])

  const refreshDeadlines = async () => {
    const fiche = (await window.api.settings.get('fiche_deadline')) || DEFAULT_FICHE_DEADLINE
    const soutenance = (await window.api.settings.get('soutenance_deadline')) || DEFAULT_SOUTENANCE_DEADLINE
    setDeadlines([
      { id: 'fiche_deadline', titre: 'Fiche de lecture', date: fiche },
      { id: 'soutenance_deadline', titre: 'Rendu & Soutenance', date: soutenance },
    ])
  }

  const refreshTasks = async () => {
    if (externalTasks) return
    const list = await window.api.tasks.list()
    setTasks(list)
  }

  const refreshJournal = async () => {
    const list = await window.api.journal.list()
    setJournalEntries(list)
  }

  useEffect(() => {
    refreshDeadlines()
    refreshTasks()
    refreshJournal()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <CalendarView
      deadlines={deadlines}
      tasks={externalTasks || tasks}
      journalEntries={journalEntries}
      yearMonth={yearMonth}
      onMonthChange={setYearMonth}
      onTaskClick={onTaskClick}
    />
  )
}
