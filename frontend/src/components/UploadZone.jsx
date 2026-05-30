import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, Image } from 'lucide-react'
import { motion } from 'framer-motion'

export default function UploadZone({ onFileSelect, currentFile }) {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onFileSelect(acceptedFiles[0])
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false
  })

  if (currentFile) {
    return (
      <motion.div
        className="upload-zone"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        style={{ borderColor: 'var(--success)', cursor: 'default' }}
      >
        <Image size={32} style={{ color: 'var(--success)', marginBottom: '0.5rem' }} />
        <p className="upload-text" style={{ color: 'var(--success)' }}>Image Selected</p>
        <p className="upload-subtext">{currentFile.name} ({(currentFile.size / 1024 / 1024).toFixed(2)} MB)</p>
        <button
          className="btn-secondary"
          style={{ marginTop: '1rem', fontSize: '0.85rem', padding: '8px 20px' }}
          onClick={(e) => { e.stopPropagation(); onFileSelect(null) }}
        >
          Remove & Upload New
        </button>
      </motion.div>
    )
  }

  return (
    <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}>
      <input {...getInputProps()} />
      <Upload size={40} className="upload-icon" />
      <p className="upload-text">Drag & drop X-ray image here</p>
      <p className="upload-subtext">or click to browse files</p>
      <div className="upload-formats">
        <span className="format-tag">.PNG</span>
        <span className="format-tag">.JPG</span>
        <span className="format-tag">.JPEG</span>
        <span className="format-tag">Max 10MB</span>
      </div>
    </div>
  )
}
