import { useState } from 'react'
import Header from './components/Header.jsx'
import MotivationBanner from './components/MotivationBanner.jsx'
import DashboardTab from './components/DashboardTab/DashboardTab.jsx'
import LibraryTab from './components/LibraryTab/LibraryTab.jsx'
import TasksTab from './components/TasksTab/TasksTab.jsx'
import JournalTab from './components/JournalTab/JournalTab.jsx'
import PresentationTab from './components/PresentationTab/PresentationTab.jsx'

const TABS = [
  { key: 'dashboard', label: 'Tableau de bord', Component: DashboardTab },
  { key: 'library', label: 'Bibliothèque', Component: LibraryTab },
  { key: 'tasks', label: 'Tâches & Calendrier', Component: TasksTab },
  { key: 'journal', label: 'Journal de bord', Component: JournalTab },
  { key: 'presentation', label: 'Préparation Soutenance', Component: PresentationTab },
]

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const ActiveTab = TABS.find((t) => t.key === tab).Component

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <MotivationBanner />
      <div className="flex flex-1 min-h-0">
        <nav className="w-56 bg-white shadow-sm flex flex-col gap-1 p-3">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`text-left px-3 py-2 rounded-lg text-sm ${
                tab === t.key ? 'bg-indigo-500 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <main className="flex-1 overflow-auto">
          <ActiveTab />
        </main>
      </div>
    </div>
  )
}
