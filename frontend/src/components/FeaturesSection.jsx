import { motion } from 'framer-motion'
import { ScanLine, Brain, Languages, FileDown, Target, ShieldCheck } from 'lucide-react'

const features = [
  {
    icon: <ScanLine size={28} />,
    title: 'Fracture Localization',
    description: 'YOLOv8-powered detection draws precise bounding boxes around fracture sites on X-ray images for accurate localization.'
  },
  {
    icon: <Brain size={28} />,
    title: 'AI Classification',
    description: 'Deep CNN model classifies fractures into sub-types including Comminuted, Spiral, Greenstick, Oblique, Transverse, and more.'
  },
  {
    icon: <Languages size={28} />,
    title: 'Dual-Language Reports',
    description: 'Automatically generate diagnostic captions in both English and Urdu with seamless RTL text rendering.'
  },
  {
    icon: <FileDown size={28} />,
    title: 'PDF Export',
    description: 'Export comprehensive diagnostic reports as professional PDF documents ready for clinical records.'
  },
  {
    icon: <Target size={28} />,
    title: 'Region Extraction',
    description: 'Automatically crops and isolates fractured regions from the X-ray for detailed, focused examination.'
  },
  {
    icon: <ShieldCheck size={28} />,
    title: 'Privacy First',
    description: 'All processing is ephemeral — no patient data is stored. Images are processed in-memory and immediately discarded except the logged in ones their previous records are saved and can only be acessed by them.'
  }
]

export default function FeaturesSection() {
  return (
    <section className="features-section" id="features">
      <div className="section-header">
        <div className="section-badge">
          <span className="hero-badge-dot"></span>
          Core Capabilities
        </div>
        <h2 className="section-title">Powered by <span className="gradient-text">Advanced AI</span></h2>
        <p className="section-subtitle">Our two-stage deep learning pipeline combines detection, classification, and natural language generation into one seamless workflow.</p>
      </div>
      <div className="features-grid container">
        {features.map((feature, index) => (
          <motion.div
            key={index}
            className="feature-card"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="feature-icon">{feature.icon}</div>
            <h3 className="feature-title">{feature.title}</h3>
            <p className="feature-description">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
