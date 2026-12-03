import DashboardTab from './components/DashboardTab/DashboardTab.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm px-6 py-4">
        <h1 className="text-2xl font-semibold text-indigo-600">Master Tracker</h1>
      </header>
      <DashboardTab />
    </div>
  )
}
