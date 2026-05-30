import Hero from '../components/Hero'
import FeaturesSection from '../components/FeaturesSection'
import HowItWorks from '../components/HowItWorks'
import { Heart } from 'lucide-react'

export default function LandingPage() {
  return (
    <>
      <Hero />
      <FeaturesSection />
      <HowItWorks />
      <footer className="footer">
        <div className="container">
          <p className="footer-text">
            Built with <Heart size={14} style={{ display: 'inline', color: 'var(--danger)', verticalAlign: 'middle' }} /> for the Final Year Project
          </p>
          <p className="footer-text" style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
            Bone Fracture Detection, Localization & Dual-Language Captioning CDSS
          </p>
          <div className="footer-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
          </div>
        </div>
      </footer>
    </>
  )
}
