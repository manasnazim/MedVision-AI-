import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Menu, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const isDashboard = location.pathname === '/analyze'
  const initials = user?.displayName?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || <UserRound size={20} />

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    setMobileMenuOpen(false)
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="navbar-content container">
        <Link to="/" className="navbar-logo">
          <img className="navbar-logo-icon" src="/medvision-mark.svg" alt="" aria-hidden="true" />
          <div>
            <div className="navbar-logo-text">MedVision AI</div>
            <div className="navbar-logo-sub">Advanced X-Ray Analysis</div>
          </div>
        </Link>
        <div className="navbar-actions">
          <div className="navbar-links">
            <Link to="/">Home</Link>
            <Link to="/analyze">Analyze</Link>
            {!isDashboard && (
              <Link to="/analyze" className="btn-primary" style={{ padding: '10px 24px', fontSize: '0.9rem' }}>
                Start Analysis
              </Link>
            )}
            {!user && (
              <Link to="/login" className="btn-primary navbar-login" style={{ padding: '10px 24px', fontSize: '0.9rem' }}>
                Login
              </Link>
            )}
          </div>
          {user && (
            <div className="user-menu">
              <button
                type="button"
                className="user-menu-trigger"
                onClick={() => {
                  setMenuOpen(!menuOpen)
                  setMobileMenuOpen(false)
                }}
                aria-label="Open account menu"
                aria-expanded={menuOpen}
                aria-controls="account-menu"
              >
                {user.photoURL ? <img src={user.photoURL} alt="" /> : <span>{initials}</span>}
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="user-menu-dropdown" id="account-menu">
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>Edit profile</Link>
                  <Link to="/records" onClick={() => setMenuOpen(false)}>Records</Link>
                  <button type="button" onClick={handleLogout}><LogOut size={15} /> Logout</button>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen)
              setMenuOpen(false)
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="mobile-nav-menu" id="mobile-navigation">
            <Link to="/" onClick={() => setMobileMenuOpen(false)}>Home</Link>
            <Link to="/analyze" onClick={() => setMobileMenuOpen(false)}>Analyze</Link>
            {!isDashboard && (
              <Link to="/analyze" className="mobile-nav-primary" onClick={() => setMobileMenuOpen(false)}>
                Start Analysis
              </Link>
            )}
            {!user && (
              <Link to="/login" className="mobile-nav-primary" onClick={() => setMobileMenuOpen(false)}>
                Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
