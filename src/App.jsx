import { useState } from 'react'
import DashboardTab from './components/DashboardTab/DashboardTab.jsx'
import LibraryTab from './components/LibraryTab/LibraryTab.jsx'
import TasksTab from './components/TasksTab/TasksTab.jsx'
import JournalTab from './components/JournalTab/JournalTab.jsx'
import PresentationTab from './components/PresentationTab/PresentationTab.jsx'

const TABS = [
  { key: 'dashboard', label: 'Tableau de bord' },
  { key: 'library', label: 'Bibliothèque' },
  { key: 'tasks', label: 'Tâches & Calendrier' },
  { key: 'journal', label: 'Journal de bord' },
  { key: 'presentation', label: 'Préparation Soutenance' },
]

export default function App() {
  const [tab, setTab] = useState('dashboard')

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-indigo-600">Master Tracker</h1>
        <nav className="flex gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`px-3 py-1 rounded-full text-sm ${
                tab === t.key ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-600'
              }`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>
      <div className="flex-1">
        {tab === 'dashboard' && <DashboardTab />}
        {tab === 'library' && <LibraryTab />}
        {tab === 'tasks' && <TasksTab />}
        {tab === 'journal' && <JournalTab />}
        {tab === 'presentation' && <PresentationTab />}
      </div>
    </div>
  )
}
