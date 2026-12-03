import { useEffect, useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import 'react-pdf/dist/esm/Page/TextLayer.css'
import 'react-pdf/dist/esm/Page/AnnotationLayer.css'
import { useSettingsStore } from '../../store/useSettingsStore.js'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export default function PdfViewer({ sourceId, filePath }) {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [pdfData, setPdfData] = useState(null)
  const [error, setError] = useState(null)
  const t = useSettingsStore((s) => s.t)

  useEffect(() => {
    setNumPages(null)
    setPageNumber(1)
    setPdfData(null)
    setError(null)
    if (!filePath || sourceId == null) return
    let cancelled = false
    window.api.sources.readPdf(sourceId).then((bytes) => {
      if (!cancelled) setPdfData(new Uint8Array(bytes))
    })
    return () => {
      cancelled = true
    }
  }, [sourceId, filePath])

  // Keep this object's identity stable across re-renders (e.g. the one onLoadSuccess
  // triggers) — a fresh { data: pdfData } literal on every render makes react-pdf think
  // the file changed and reload it, reusing the same now-detached ArrayBuffer.
  // Computed unconditionally (before any early return) to respect the Rules of Hooks.
  const file = useMemo(() => (pdfData ? { data: pdfData } : null), [pdfData])

  if (!filePath) {
    return <div className="flex-1 flex items-center justify-center text-slate-400">{t('source.noPdf')}</div>
  }

  if (!pdfData) {
    return <div className="flex-1 flex items-center justify-center text-slate-400">{t('source.pdfLoading')}</div>
  }

  return (
    <div className="flex-1 flex flex-col items-center overflow-auto bg-slate-100 rounded-xl p-2">
      <Document
        file={file}
        onLoadSuccess={({ numPages: n }) => setNumPages(n)}
        onLoadError={(err) => setError(`Document: ${err?.message || err}`)}
      >
        <Page
          pageNumber={pageNumber}
          onRenderError={(err) => setError(`Page: ${err?.message || err}`)}
        />
      </Document>
      {error && <div className="text-xs text-corail-700 bg-corail-50 rounded p-2 mt-2 max-w-full break-words">{error}</div>}
      {numPages && (
        <div className="flex items-center gap-2 mt-2">
          <button
            className="px-2 py-1 bg-white rounded shadow-sm disabled:opacity-40"
            disabled={pageNumber <= 1}
            onClick={() => setPageNumber((p) => p - 1)}
          >
            ‹
          </button>
          <span className="text-sm text-slate-600">
            {pageNumber} / {numPages}
          </span>
          <button
            className="px-2 py-1 bg-white rounded shadow-sm disabled:opacity-40"
            disabled={pageNumber >= numPages}
            onClick={() => setPageNumber((p) => p + 1)}
          >
            ›
          </button>
        </div>
      )}
    </div>
  )
}
