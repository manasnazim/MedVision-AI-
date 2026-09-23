import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Download, Trash2 } from 'lucide-react'
import { deleteAnalysisRecord, getAnalysisRecords } from '../services/records'
import { useAuth } from '../context/useAuth'
import { createReportPdf } from '../services/reportPdf'

export default function RecordsPage() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloadingId, setDownloadingId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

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
        imageUrl: record.imageUrl,
        generatedAt: record.analyzedAt ? new Date(record.analyzedAt) : new Date(),
        userName: record.userName || user?.displayName || user?.email || 'User',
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

  const deleteRecord = async (record) => {
    if (!window.confirm('Delete this analysis record?')) return

    setDeletingId(record.id)
    setError('')
    try {
      await deleteAnalysisRecord(user.uid, record.id)
      setRecords((currentRecords) => currentRecords.filter(({ id }) => id !== record.id))
    } catch (deleteError) {
      console.error('Unable to delete record:', deleteError)
      setError('Unable to delete this record. Please try again.')
    } finally {
      setDeletingId(null)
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
                <img src={record.imageUrl} alt="Analyzed X-ray" />
                <div>
                  <p className={`record-status ${record.analysis?.detections?.length ? 'fracture' : 'clear'}`}>
                    {record.analysis?.detections?.length ? 'Fracture detected' : 'No fracture detected'}
                  </p>
                  <small>{record.analyzedAt ? new Date(record.analyzedAt).toLocaleString() : 'Saved just now'}</small>
                  <div className="record-actions">
                    <button
                      className="record-download"
                      onClick={() => downloadReport(record)}
                      disabled={downloadingId === record.id || deletingId === record.id}
                    >
                      <Download size={15} />
                      {downloadingId === record.id ? 'Generating...' : 'Download report'}
                    </button>
                    <button
                      className="record-delete"
                      onClick={() => deleteRecord(record)}
                      disabled={downloadingId === record.id || deletingId === record.id}
                    >
                      <Trash2 size={15} />
                      {deletingId === record.id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
