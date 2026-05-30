import { useRef, useEffect } from 'react'
import { ImageOff } from 'lucide-react'
import { motion } from 'framer-motion'

export default function XRayViewer({ imageUrl, boundingBoxes, isProcessing }) {
  const canvasRef = useRef(null)
  const imgRef = useRef(null)

  useEffect(() => {
    if (!imageUrl || !boundingBoxes || boundingBoxes.length === 0) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      ctx.drawImage(img, 0, 0)

      boundingBoxes.forEach((box, i) => {
        const colors = ['#00d4ff', '#7c3aed', '#10b981', '#f59e0b']
        const color = colors[i % colors.length]

        ctx.strokeStyle = color
        ctx.lineWidth = 3
        ctx.strokeRect(box.x, box.y, box.width, box.height)

        // Label background
        const label = `${box.label} (${box.confidence}%)`
        ctx.font = 'bold 14px Inter, sans-serif'
        const textWidth = ctx.measureText(label).width
        ctx.fillStyle = color
        ctx.fillRect(box.x, box.y - 24, textWidth + 12, 24)

        // Label text
        ctx.fillStyle = '#0a0f1e'
        ctx.fillText(label, box.x + 6, box.y - 7)
      })
    }
    img.src = imageUrl
  }, [imageUrl, boundingBoxes])

  if (!imageUrl) {
    return (
      <div className="viewer-canvas">
        <div className="viewer-placeholder">
          <ImageOff size={64} />
          <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>No Image Uploaded</p>
          <p>Upload an X-ray image to begin analysis</p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      className="viewer-canvas"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {isProcessing && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10, borderRadius: 'var(--radius-sm)'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div className="hero-scan-line" style={{ position: 'relative', width: '200px', height: '2px', marginBottom: '1rem' }}></div>
            <p className="glow-text" style={{ fontSize: '1.1rem' }}>Analyzing X-Ray...</p>
          </div>
        </div>
      )}
      {boundingBoxes && boundingBoxes.length > 0 ? (
        <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
      ) : (
        <img ref={imgRef} src={imageUrl} alt="Uploaded X-Ray" />
      )}
    </motion.div>
  )
}
