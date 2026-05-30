import { Link, useLocation } from 'react-router-dom'
import { Activity } from 'lucide-react'

export default function Navbar() {
  const location = useLocation()
  const isDashboard = location.pathname === '/analyze'

  return (
    <nav className="navbar">
      <div className="navbar-content container">
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">
            <Activity size={22} color="#0a0f1e" />
          </div>
          <div>
            <div className="navbar-logo-text">MedVision AI</div>
            <div className="navbar-logo-sub">Clinical Decision Support</div>
          </div>
        </Link>
        <div className="navbar-links">
          <Link to="/">Home</Link>
          <Link to="/analyze">Analyze</Link>
          {!isDashboard && (
            <Link to="/analyze" className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.9rem' }}>
              Start Analysis
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
