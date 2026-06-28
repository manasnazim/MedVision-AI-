import Hero from '../components/Hero'
import FeaturesSection from '../components/FeaturesSection'
import HowItWorks from '../components/HowItWorks'
import { TriangleAlert } from 'lucide-react'

export default function LandingPage() {
  return (
    <>
      <Hero />
      <FeaturesSection />
      <HowItWorks />
      <footer className="footer">
        <div className="container">
          <p className="footer-text">
            Disclaimer <TriangleAlert size={14} style={{ display: 'inline', color: 'var(--danger)', verticalAlign: 'middle' }} />:<br /> Medvision AI uses advanced AI algorithms for educational and research purposes. It is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the guidance of a qualified healthcare provider with any questions regarding a medical condition.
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
