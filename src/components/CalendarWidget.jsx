import { useEffect, useState } from 'react'
import CalendarView from './CalendarView.jsx'

function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function CalendarWidget({ tasks: externalTasks, onTaskClick, allowAddMilestone = true }) {
  const [yearMonth, setYearMonth] = useState(currentYearMonth())
  const [milestones, setMilestones] = useState([])
  const [tasks, setTasks] = useState([])
  const [journalEntries, setJournalEntries] = useState([])

  const refreshMilestones = async () => {
    const list = await window.api.milestones.list(yearMonth)
    setMilestones(list)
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
    refreshMilestones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearMonth])

  useEffect(() => {
    refreshTasks()
    refreshJournal()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleAddMilestone = async (data) => {
    await window.api.milestones.create(data)
    await refreshMilestones()
  }

  return (
    <CalendarView
      milestones={milestones}
      tasks={externalTasks || tasks}
      journalEntries={journalEntries}
      yearMonth={yearMonth}
      onMonthChange={setYearMonth}
      onAddMilestone={allowAddMilestone ? handleAddMilestone : null}
      onTaskClick={onTaskClick}
    />
  )
}
