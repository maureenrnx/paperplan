import { useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export default function PdfViewer({ filePath }) {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)

  if (!filePath) {
    return <div className="flex-1 flex items-center justify-center text-slate-400">Aucun PDF importé</div>
  }

  return (
    <div className="flex-1 flex flex-col items-center overflow-auto bg-slate-100 rounded-xl p-2">
      <Document file={`file://${filePath}`} onLoadSuccess={({ numPages: n }) => setNumPages(n)}>
        <Page pageNumber={pageNumber} />
      </Document>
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
