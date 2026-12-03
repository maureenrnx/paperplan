import { useEffect, useState } from 'react'
import ImradCard from './ImradCard.jsx'
import PomodoroTimer from './PomodoroTimer.jsx'
import CalendarWidget from '../CalendarWidget.jsx'
import { useSettingsStore } from '../../store/useSettingsStore.js'

export default function DashboardTab() {
  const [sections, setSections] = useState([])
  const t = useSettingsStore((s) => s.t)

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

  const handleNameChange = async (id, nom) => {
    await window.api.sections.updateName(id, nom)
    await refresh()
  }

  const handleDocumentTypeChange = async (id, documentType) => {
    await window.api.sections.updateDocumentType(id, documentType)
    await refresh()
  }

  const handleDelete = async (id) => {
    await window.api.sections.delete(id)
    await refresh()
  }

  const handleAddSection = async (e) => {
    e.preventDefault()
    const form = e.target
    const nom = form.nom.value.trim()
    if (!nom) return
    await window.api.sections.create({ nom, document_type: form.document_type.value })
    form.reset()
    await refresh()
  }

  return (
    <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sections.map((section) => (
            <ImradCard
              key={section.id}
              section={section}
              onStatusChange={handleStatusChange}
              onWordCountChange={handleWordCountChange}
              onTargetChange={handleTargetChange}
              onNameChange={handleNameChange}
              onDocumentTypeChange={handleDocumentTypeChange}
              onDelete={handleDelete}
            />
          ))}
        </div>
        <form className="flex flex-wrap gap-2 items-end bg-white rounded-xl shadow-sm p-4" onSubmit={handleAddSection}>
          <input
            name="nom"
            placeholder={t('imrad.newSectionPlaceholder')}
            className="flex-1 rounded border border-slate-200 p-2 text-sm"
            required
          />
          <select name="document_type" className="rounded border border-slate-200 p-2 text-sm">
            <option value="article">{t('imrad.docType.article')}</option>
            <option value="fiche_lecture">{t('imrad.docType.fiche_lecture')}</option>
          </select>
          <button className="px-3 py-2 rounded-lg bg-indigo-500 text-white text-sm">{t('imrad.addSection')}</button>
        </form>
      </div>
      <div className="flex flex-col gap-4">
        <PomodoroTimer />
        <CalendarWidget />
      </div>
    </div>
  )
}
