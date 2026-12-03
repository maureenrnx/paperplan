import PdfViewer from './PdfViewer.jsx'
import SourceForm from './SourceForm.jsx'

export default function SourceSplitView({ source, onSave }) {
  return (
    <div className="flex-1 flex gap-4 min-h-0">
      <PdfViewer sourceId={source.id} filePath={source.chemin_pdf} />
      <SourceForm source={source} onSave={onSave} />
    </div>
  )
}
