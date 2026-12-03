import { useEffect, useState } from 'react'
import PdfViewer from './PdfViewer.jsx'
import SourceForm from './SourceForm.jsx'
import SourceView from './SourceView.jsx'

export default function SourceSplitView({ source, onSave }) {
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    setEditing(false)
  }, [source.id])

  const handleSave = async (draft) => {
    await onSave(draft)
    setEditing(false)
  }

  return (
    <div className="flex-1 flex gap-4 min-h-0">
      <PdfViewer sourceId={source.id} filePath={source.chemin_pdf} />
      {editing ? (
        <SourceForm source={source} onSave={handleSave} onCancel={() => setEditing(false)} />
      ) : (
        <SourceView source={source} onEdit={() => setEditing(true)} />
      )}
    </div>
  )
}
