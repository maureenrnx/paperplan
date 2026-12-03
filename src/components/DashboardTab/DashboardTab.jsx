import { useEffect, useState } from 'react'
import ImradCard from './ImradCard.jsx'
import PomodoroTimer from './PomodoroTimer.jsx'
import CalendarWidget from '../CalendarWidget.jsx'

export default function DashboardTab() {
  const [sections, setSections] = useState([])

  const refresh = async () => {
    const list = await window.api.sections.list()
    setSections(list)
  }

  useEffect(() => {
    refresh()
  }, [])

  const handleStatusChange = async (id, statut) => {
    await window.api.sections.updateStatus(id, statut)
    await refresh()
  }

  const handleWordCountChange = async (id, mots) => {
    await window.api.sections.updateWordCount(id, mots)
    await refresh()
  }

  const handleTargetChange = async (id, mots) => {
    await window.api.sections.updateTarget(id, mots)
    await refresh()
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
        {sections.map((section) => (
          <ImradCard
            key={section.id}
            section={section}
            onStatusChange={handleStatusChange}
            onWordCountChange={handleWordCountChange}
            onTargetChange={handleTargetChange}
          />
        ))}
      </div>
      <div className="flex flex-col gap-4">
        <PomodoroTimer />
        <CalendarWidget />
      </div>
    </div>
  )
}
