import { useEffect, useState } from 'react'
import TaskList from './TaskList.jsx'
import CalendarView from './CalendarView.jsx'

function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function TasksTab() {
  const [tasks, setTasks] = useState([])
  const [allTasks, setAllTasks] = useState([])
  const [phaseFilter, setPhaseFilter] = useState(null)
  const [milestones, setMilestones] = useState([])
  const [yearMonth, setYearMonth] = useState(currentYearMonth())
  const [highlightedTaskId, setHighlightedTaskId] = useState(null)

  const refreshTasks = async () => {
    const list = await window.api.tasks.list(phaseFilter ? { phase: phaseFilter } : undefined)
    setTasks(list)
    // The calendar shows every task's due date regardless of the list's phase filter.
    const all = phaseFilter ? await window.api.tasks.list() : list
    setAllTasks(all)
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

  const handleTaskClick = (taskId) => {
    // Clear any phase filter so the clicked task is guaranteed to be visible in the list.
    setPhaseFilter(null)
    setHighlightedTaskId(taskId)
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
          highlightedTaskId={highlightedTaskId}
        />
      </div>
      <div>
        <CalendarView
          milestones={milestones}
          tasks={allTasks}
          yearMonth={yearMonth}
          onMonthChange={setYearMonth}
          onAddMilestone={handleAddMilestone}
          onTaskClick={handleTaskClick}
        />
      </div>
    </div>
  )
}
