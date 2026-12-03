import { useEffect, useState } from 'react'
import TaskList from './TaskList.jsx'
import CalendarView from './CalendarView.jsx'

function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function TasksTab() {
  const [tasks, setTasks] = useState([])
  const [phaseFilter, setPhaseFilter] = useState(null)
  const [milestones, setMilestones] = useState([])
  const [yearMonth, setYearMonth] = useState(currentYearMonth())

  const refreshTasks = async () => {
    const list = await window.api.tasks.list(phaseFilter ? { phase: phaseFilter } : undefined)
    setTasks(list)
  }

  const refreshMilestones = async () => {
    const list = await window.api.milestones.list(yearMonth)
    setMilestones(list)
  }

  useEffect(() => {
    refreshTasks()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phaseFilter])

  useEffect(() => {
    refreshMilestones()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yearMonth])

  const handleCreate = async (data) => {
    await window.api.tasks.create(data)
    await refreshTasks()
  }

  const handleToggleDone = async (task) => {
    await window.api.tasks.updateStatus(task.id, task.statut === 'fait' ? 'a_faire' : 'fait')
    await refreshTasks()
  }

  const handleAddMilestone = async (data) => {
    await window.api.milestones.create(data)
    await refreshMilestones()
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2">
        <TaskList
          tasks={tasks}
          phaseFilter={phaseFilter}
          onPhaseFilterChange={setPhaseFilter}
          onToggleDone={handleToggleDone}
          onCreate={handleCreate}
        />
      </div>
      <div>
        <CalendarView
          milestones={milestones}
          yearMonth={yearMonth}
          onMonthChange={setYearMonth}
          onAddMilestone={handleAddMilestone}
        />
      </div>
    </div>
  )
}
