import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Scan, CheckCircle2, Loader2, ChevronRight } from 'lucide-react'
import UploadZone from '../components/UploadZone'
import XRayViewer from '../components/XRayViewer'
import ResultsPanel from '../components/ResultsPanel'
import ReportPanel from '../components/ReportPanel'
import ExportButton from '../components/ExportButton'
import { useAuth } from '../context/useAuth'
import { saveAnalysisRecord } from '../services/records'
import { createReportPdf } from '../services/reportPdf'



const processingSteps = [
  'Uploading image...',
  'Preprocessing X-ray...',
  'Running YOLOv8 detection...',
  'Extracting fracture regions...',
  'Running CNN classification...',
  'Generating diagnostic report...',
  'Analysis complete!'
]

function normalizeAiResponse(data) {
  if (data.analysis && Array.isArray(data.analysis.detections)) {
    return {
      analysis: data.analysis,
      report: data.report
    }
  }

  const reportItems = Array.isArray(data.report) ? data.report : []
  const detections = reportItems.map((item) => ({
    label: item.class,
    bodyPart: 'Detected region',
    confidence: item.classifier_confidence,
    bbox: {
      x: item.bbox[0],
      y: item.bbox[1],
      width: item.bbox[2] - item.bbox[0],
      height: item.bbox[3] - item.bbox[1]
    }
  }))

  const findings = reportItems.map((item) => item.english_description)
  const urduFindings = reportItems.map((item) => item.urdu_description)

  return {
    analysis: { detections },
    report: {
      english: {
        summary: detections.length
          ? `${detections.length} fracture region${detections.length > 1 ? 's' : ''} detected.`
          : 'No fractures were detected in this image.',
        findings,
        recommendation: 'Please consult a qualified medical professional for clinical evaluation.'
      },
      urdu: {
        summary: detections.length
          ? `${detections.length} فریکچر کے حصے پائے گئے ہیں۔`
          : 'اس تصویر میں کوئی فریکچر نہیں پایا گیا۔',
        findings: urduFindings,
        recommendation: 'طبی معائنے کے لیے کسی مستند طبی ماہر سے رجوع کریں۔'
      }
    }
  }
}

export default function AnalysisDashboard() {
  const [file, setFile] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentStep, setCurrentStep] = useState(0)
  const [results, setResults] = useState(null)
  const [report, setReport] = useState(null)
  const [boundingBoxes, setBoundingBoxes] = useState(null)
  const [saveError, setSaveError] = useState('')
  const { user } = useAuth()

  const handleFileSelect = useCallback((selectedFile) => {
    if (selectedFile) {
      setFile(selectedFile)
      setImageUrl(URL.createObjectURL(selectedFile))
      setResults(null)
      setReport(null)
      setBoundingBoxes(null)
      setSaveError('')
      setProgress(0)
      setCurrentStep(0)
    } else {
      setFile(null)
      setImageUrl(null)
      setResults(null)
      setReport(null)
      setBoundingBoxes(null)
      setProgress(0)
      setCurrentStep(0)
    }
  }, [])

  const handleAnalyze = async () => {
    if (!file) return
    setIsProcessing(true)
    setProgress(0)
    setCurrentStep(0)
    setResults(null)
    setReport(null)
    setBoundingBoxes(null)

    try {
      // Create FormData with the image file
      const formData = new FormData()
      formData.append('image', file)

      // Start progress animation and backend request in parallel
      const progressPromise = (async () => {
        for (let i = 0; i < processingSteps.length; i++) {
          setCurrentStep(i)
          setProgress(Math.round(((i + 1) / processingSteps.length) * 100))
          await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 400))
        }
      })()

      // Send POST request to the backend API
      const response = await fetch('http://localhost:5000/api/analyze', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        throw new Error(`Backend error: ${response.statusText}`)
      }

      const data = await response.json()
      const { analysis, report } = normalizeAiResponse(data)

      // Wait for progress animation to finish before showing results
      await progressPromise

      // Scale bounding boxes based on image dimensions
      const completeAnalysis = async (boxes) => {
        setBoundingBoxes(boxes)
        setResults(analysis)
        setReport(report)
        setIsProcessing(false)
        try {
          const analyzedAt = new Date()
          const pdfBlob = await createReportPdf({
            fileName: file.name,
            imageUrl,
            analysis,
            report,
            generatedAt: analyzedAt,
            userName: user?.displayName || user?.email || 'User',
          })
          await saveAnalysisRecord({
            userId: user.uid,
            userName: user?.displayName || user?.email || 'User',
            file,
            analysis,
            report,
            pdfBlob,
            analyzedAt: analyzedAt.toISOString(),
          })
        } catch (saveError) {
          console.error('Error saving analysis record:', saveError)
          setSaveError(`Analysis completed, but the record could not be saved. ${saveError.message}`)
        }
      }

      const boxes = analysis.detections.map(d => ({
        ...d.bbox,
        label: d.label,
        confidence: d.confidence
      }))
      void completeAnalysis(boxes)
    } catch (error) {
      console.error('Error analyzing image:', error)
      alert(`Error: ${error.message}\n\nMake sure the backend server is running on http://localhost:5000`)
      setIsProcessing(false)
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <motion.h1
          className="dashboard-title"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Scan size={28} style={{ color: 'var(--accent)', verticalAlign: 'middle', marginRight: '10px' }} />
          X-Ray Analysis Dashboard
        </motion.h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
          Upload a bone X-ray image to detect and classify fractures with AI-powered analysis.
        </p>
      </div>

      <div className="dashboard-layout">
        {/* Left Panel - Image Viewer */}
        <div className="viewer-panel">
          <div className="viewer-header">
            <span className="viewer-title">
              <Scan size={16} style={{ color: 'var(--accent)' }} />
              X-Ray Viewer
            </span>
            {results && (
              <span style={{ fontSize: '0.85rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <CheckCircle2 size={14} /> Analysis Complete
              </span>
            )}
          </div>
          <XRayViewer
            imageUrl={imageUrl}
            boundingBoxes={boundingBoxes}
            isProcessing={isProcessing}
          />
        </div>

        {/* Right Panel - Controls & Results */}
        <div className="controls-panel">
          {/* Upload Section */}
          <div className="control-card">
            <h3 className="control-card-title">
              <ChevronRight size={18} style={{ color: 'var(--accent)' }} />
              Step 1: Upload Image
            </h3>
            <UploadZone onFileSelect={handleFileSelect} currentFile={file} />
          </div>

          {/* Process Button */}
          <div className="control-card">
            <h3 className="control-card-title">
              <ChevronRight size={18} style={{ color: 'var(--accent)' }} />
              Step 2: Run Analysis
            </h3>
            <button
              className="process-btn"
              onClick={handleAnalyze}
              disabled={!file || isProcessing}
            >
              {isProcessing ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Loader2 size={20} className="spin" /> Processing...
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Scan size={20} /> Analyze X-Ray
                </span>
              )}
            </button>

            {/* Progress */}
            {isProcessing && (
              <motion.div
                className="progress-container"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="progress-bar-track">
                  <motion.div
                    className="progress-bar-fill"
                    initial={{ width: '0%' }}
                    animate={{ width: `${progress}%` }}
                  />
                </div>
                <div className="progress-steps">
                  {processingSteps.map((step, i) => (
                    <div
                      key={i}
                      className={`progress-step ${i === currentStep ? 'active' : ''} ${i < currentStep ? 'done' : ''}`}
                    >
                      <div className="progress-step-icon">
                        {i < currentStep ? '✓' : i === currentStep ? '›' : ''}
                      </div>
                      {step}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Results */}
          <ResultsPanel results={results} />
          {saveError && <p className="auth-error" role="alert">{saveError}</p>}

          {/* Export */}
          {results && (
            <motion.div
              className="control-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <h3 className="control-card-title">
                <ChevronRight size={18} style={{ color: 'var(--accent)' }} />
                Step 3: Export Report
              </h3>
              <ExportButton results={results} report={report} imageUrl={imageUrl} />
            </motion.div>
          )}
        </div>
      </div>

      {/* Report Panel - Full Width Below */}
      {report && (
        <div className="container" style={{ paddingBottom: '3rem' }}>
          <ReportPanel report={report} />
        </div>
      )}
    </div>
  )
}
