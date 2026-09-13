import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Activity, ChevronDown, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../context/useAuth'

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const isDashboard = location.pathname === '/analyze'
  const initials = user?.displayName?.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || <UserRound size={20} />

  const handleLogout = async () => {
    await logout()
    setMenuOpen(false)
    navigate('/')
  }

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
          {!user ? (
            <Link to="/login" className="btn-primary navbar-login" style={{ padding: '10px 24px', fontSize: '0.9rem' }}>
              Login
            </Link>
          ) : (
            <div className="user-menu">
              <button className="user-menu-trigger" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
                {user.photoURL ? <img src={user.photoURL} alt="Your profile" /> : <span>{initials}</span>}
                <ChevronDown size={15} />
              </button>
              {menuOpen && (
                <div className="user-menu-dropdown">
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>Edit profile</Link>
                  <Link to="/records" onClick={() => setMenuOpen(false)}>Records</Link>
                  <button onClick={handleLogout}><LogOut size={15} /> Logout</button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
