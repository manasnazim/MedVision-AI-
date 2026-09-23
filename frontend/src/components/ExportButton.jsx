import { useState } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { createReportPdf } from '../services/reportPdf'

export default function ExportButton({ results, report, imageUrl }) {
  const [exporting, setExporting] = useState(false)
  const { user } = useAuth()

  const handleExport = async () => {
    setExporting(true)
    try {
      const pdfBlob = await createReportPdf({
        fileName: 'Uploaded X-ray',
        imageUrl,
        analysis: results,
        report,
        generatedAt: new Date(),
        userName: user?.displayName || user?.email || 'User',
      })
      const downloadUrl = URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = 'MedVision_AI_Report.pdf'
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error('PDF export failed:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="export-actions">
      <button
        className="export-btn btn-primary"
        onClick={handleExport}
        disabled={exporting || !results}
        style={{ flex: 1 }}
      >
        {exporting ? (
          <><Loader2 size={18} className="spin" /> Generating PDF...</>
        ) : (
          <><Download size={18} /> Export PDF Report</>
        )}
      </button>
    </div>
  )
}
