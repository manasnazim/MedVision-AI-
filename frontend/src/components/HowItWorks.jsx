import { motion } from 'framer-motion'
import { Upload, Cpu, FileSearch, FileText } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: <Upload size={24} />,
    title: 'Upload X-Ray Image',
    description: 'Drag and drop or browse to upload a patient\'s bone X-ray image. Supports PNG, JPG, and JPEG formats up to 10MB.'
  },
  {
    number: '02',
    icon: <Cpu size={24} />,
    title: 'AI Detection & Localization',
    description: 'Our YOLOv26 model scans the X-ray in real-time, detecting fracture regions and drawing precise bounding boxes around them.'
  },
  {
    number: '03',
    icon: <FileSearch size={24} />,
    title: 'Classification & Analysis',
    description: 'Each detected region is passed through DenseNet classifier to determine the specific fracture sub-type with confidence scoring.'
  },
  {
    number: '04',
    icon: <FileText size={24} />,
    title: 'Report Generation',
    description: 'A structured diagnostic report is generated in both English and Urdu, ready for clinical review and PDF export.'
  }
]

export default function HowItWorks() {
  return (
    <section className="howitworks-section" id="how-it-works">
      <div className="section-header">
        <div className="section-badge">
          <span className="hero-badge-dot"></span>
          Workflow
        </div>
        <h2 className="section-title">How It <span className="gradient-text">Works</span></h2>
        <p className="section-subtitle">From upload to diagnosis in under 3 seconds — a seamless four-step process.</p>
      </div>
      <div className="steps-container container">
        {steps.map((step, index) => (
          <motion.div
            key={index}
            className="step-item"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ duration: 0.6, delay: index * 0.15 }}
          >
            <div className="step-number">{step.number}</div>
            <div className="step-content">
              <h3 className="step-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: 'var(--accent)' }}>{step.icon}</span>
                {step.title}
              </h3>
              <p className="step-description">{step.description}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
