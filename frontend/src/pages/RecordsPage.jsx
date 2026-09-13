import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAnalysisRecords } from '../services/records'
import { useAuth } from '../context/useAuth'
import { createReportPdf } from '../services/reportPdf'

export default function RecordsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    let active = true
    getAnalysisRecords(user.uid)
      .then((savedRecords) => {
        if (active) setRecords(savedRecords)
      })
      .catch((recordsError) => {
        console.error('Unable to load records:', recordsError)
        if (!active) return
        if (recordsError.code === 'permission-denied') {
          setError('Firestore access is denied. Publish the firestore.rules file in your Firebase Console.')
        } else if (recordsError.code === 'failed-precondition') {
          setError('Firestore is not enabled for this Firebase project. Create a Firestore database in Firebase Console.')
        } else {
          setError('Unable to load your records. Check that Firestore is enabled and configured.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [user.uid])

  const downloadReport = async (record) => {
    setDownloadingId(record.id)
    setError('')
    try {
      const pdfBlob = await createReportPdf({
        fileName: record.fileName,
        analysis: record.analysis,
        report: record.report,
        generatedAt: record.analyzedAt ? new Date(record.analyzedAt) : new Date(),
      })
      const downloadUrl = URL.createObjectURL(pdfBlob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = `MedVision_AI_${record.fileName.replace(/\.[^/.]+$/, '')}_Report.pdf`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(downloadUrl)
    } catch (downloadError) {
      console.error('Unable to download report:', downloadError)
      setError('Unable to generate this PDF report. Please try again.')
    } finally {
      setDownloadingId(null)
    }
  }

  return (
    <main className="empty-page container">
      <div className="glass-panel">
        <h1>Records</h1>
        {loading && <p>Loading your records...</p>}
        {error && <p className="auth-error" role="alert">{error}</p>}
        {!loading && !error && records.length === 0 && (
          <>
            <p>No analysis records yet.</p>
            <Link to="/analyze" className="btn-primary records-action">Run your first analysis</Link>
          </>
        )}
        {!loading && records.length > 0 && (
          <div className="records-grid">
            {records.map((record) => (
              <article className="record-card" key={record.id}>
                <img src={record.imageUrl} alt={record.fileName} />
                <div>
                  <h2>{record.fileName}</h2>
                  <p>{record.analysis?.classification || 'Analysis completed'}</p>
                  <small>{record.analyzedAt ? new Date(record.analyzedAt).toLocaleString() : 'Saved just now'}</small>
                  <button
                    className="record-download"
                    onClick={() => downloadReport(record)}
                    disabled={downloadingId === record.id}
                  >
                    {downloadingId === record.id ? 'Generating PDF...' : 'Download PDF report'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
