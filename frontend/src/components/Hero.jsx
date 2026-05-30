import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Shield, Zap, Globe } from 'lucide-react'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-content container">
        <motion.div
          className="hero-text"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div className="hero-badge">
            <span className="hero-badge-dot"></span>
            AI-Powered Medical Imaging
          </div>
          <h1 className="hero-title">
            Bone Fracture<br />
            <span>Detection & Analysis</span>
          </h1>
          <p className="hero-description">
            Advanced Clinical Decision Support System powered by deep learning.
            Detect, localize, and classify bone fractures from X-ray images with
            automated dual-language diagnostic reports in English and Urdu.
          </p>
          <div className="hero-actions">
            <Link to="/analyze" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
              Start Analysis <ArrowRight size={18} />
            </Link>
            <a href="#features" className="btn-secondary">Learn More</a>
          </div>
          <div className="hero-stats">
            <motion.div
              className="stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <span className="stat-value">98.2%</span>
              <span className="stat-label">Detection Accuracy</span>
            </motion.div>
            <motion.div
              className="stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
            >
              <span className="stat-value">&lt;3s</span>
              <span className="stat-label">Processing Time</span>
            </motion.div>
            <motion.div
              className="stat-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              <span className="stat-value">7+</span>
              <span className="stat-label">Fracture Types</span>
            </motion.div>
          </div>
        </motion.div>
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <div className="hero-3d-container">
            <div className="hero-image-frame">
              <img src="/xray-placeholder.png" alt="X-Ray Analysis" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.7 }} />
              <div className="hero-scan-line"></div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
