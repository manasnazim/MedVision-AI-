import { motion } from 'framer-motion'
import { Activity, AlertTriangle } from 'lucide-react'

export default function ResultsPanel({ results }) {
  if (!results) return null

  const getConfidenceClass = (conf) => {
    if (conf >= 80) return 'confidence-high'
    if (conf >= 60) return 'confidence-med'
    return 'confidence-low'
  }

  const getConfidenceColor = (conf) => {
    if (conf >= 80) return 'var(--success)'
    if (conf >= 60) return 'var(--warning)'
    return 'var(--danger)'
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="control-card">
        <h3 className="control-card-title">
          <Activity size={18} style={{ color: 'var(--accent)' }} />
          Detection Results
        </h3>
        {results.detections.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)' }}>
            <AlertTriangle size={32} style={{ marginBottom: '0.5rem', color: 'var(--warning)' }} />
            <p>No fractures detected in this image.</p>
          </div>
        ) : (
          results.detections.map((det, i) => (
            <div key={i} className="result-item">
              <div>
                <div className="result-label">{det.label}</div>
                <div className="result-sublabel">Region {i + 1} — {det.bodyPart}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className={`result-value ${getConfidenceClass(det.confidence)}`}>
                  {det.confidence}%
                </div>
                <div className="confidence-bar">
                  <div
                    className="confidence-bar-fill"
                    style={{
                      width: `${det.confidence}%`,
                      background: getConfidenceColor(det.confidence)
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
        {results.detections.length > 0 && (
          <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--glass)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} style={{ color: 'var(--accent)' }} />
            <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              {results.detections.length} fracture region{results.detections.length > 1 ? 's' : ''} detected
            </span>
          </div>
        )}
      </div>
    </motion.div>
  )
}
