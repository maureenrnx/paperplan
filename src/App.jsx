import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import MotivationBanner from './components/MotivationBanner.jsx'
import DashboardTab from './components/DashboardTab/DashboardTab.jsx'
import LibraryTab from './components/LibraryTab/LibraryTab.jsx'
import TasksTab from './components/TasksTab/TasksTab.jsx'
import JournalTab from './components/JournalTab/JournalTab.jsx'
import PresentationTab from './components/PresentationTab/PresentationTab.jsx'
import { useSettingsStore } from './store/useSettingsStore.js'

const TABS = [
  { key: 'dashboard', labelKey: 'nav.dashboard', Component: DashboardTab },
  { key: 'library', labelKey: 'nav.library', Component: LibraryTab },
  { key: 'tasks', labelKey: 'nav.tasks', Component: TasksTab },
  { key: 'journal', labelKey: 'nav.journal', Component: JournalTab },
  { key: 'presentation', labelKey: 'nav.presentation', Component: PresentationTab },
]

export default function App() {
  const [tab, setTab] = useState('dashboard')
  const t = useSettingsStore((s) => s.t)
  const load = useSettingsStore((s) => s.load)
  const ActiveTab = TABS.find((tb) => tb.key === tab).Component

  useEffect(() => {
    load()
  }, [load])

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Header />
      <MotivationBanner />
      <div className="flex flex-1 min-h-0">
        <nav className="w-56 bg-white shadow-sm flex flex-col gap-1 p-3">
          {TABS.map((tb) => (
            <button
              key={tb.key}
              className={`text-left px-3 py-2 rounded-lg text-sm ${
                tab === tb.key ? 'bg-indigo-500 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
              onClick={() => setTab(tb.key)}
            >
              {t(tb.labelKey)}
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
