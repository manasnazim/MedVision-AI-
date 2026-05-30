import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText } from 'lucide-react'

export default function ReportPanel({ report }) {
  const [lang, setLang] = useState('en')

  if (!report) return null

  const content = lang === 'en' ? report.english : report.urdu

  return (
    <motion.div
      className="report-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="report-header">
        <h3 className="control-card-title" style={{ margin: 0 }}>
          <FileText size={18} style={{ color: 'var(--accent)' }} />
          Diagnostic Report
        </h3>
        <div className="lang-toggle">
          <button
            className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
            onClick={() => setLang('en')}
          >
            English
          </button>
          <button
            className={`lang-btn ${lang === 'ur' ? 'active' : ''}`}
            onClick={() => setLang('ur')}
          >
            اردو
          </button>
        </div>
      </div>
      <div className={`report-content ${lang === 'ur' ? 'urdu' : ''}`}>
        <div className={`report-finding ${lang === 'ur' ? 'urdu' : ''}`}>
          <strong style={{ color: 'var(--text-primary)' }}>
            {lang === 'en' ? 'Summary' : 'خلاصہ'}
          </strong>
          <p style={{ marginTop: '0.5rem' }}>{content.summary}</p>
        </div>
        {content.findings.map((finding, i) => (
          <div key={i} className={`report-finding ${lang === 'ur' ? 'urdu' : ''}`}>
            <strong style={{ color: 'var(--text-primary)' }}>
              {lang === 'en' ? `Finding ${i + 1}` : `${i + 1} نتیجہ`}
            </strong>
            <p style={{ marginTop: '0.5rem' }}>{finding}</p>
          </div>
        ))}
        <div className={`report-finding ${lang === 'ur' ? 'urdu' : ''}`}>
          <strong style={{ color: 'var(--text-primary)' }}>
            {lang === 'en' ? 'Recommendation' : 'سفارش'}
          </strong>
          <p style={{ marginTop: '0.5rem' }}>{content.recommendation}</p>
        </div>
      </div>
    </motion.div>
  )
}
