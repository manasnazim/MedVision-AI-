import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import ThreeBackground from './components/ThreeBackground'
import LandingPage from './pages/LandingPage'
import AnalysisDashboard from './pages/AnalysisDashboard'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'
import RecordsPage from './pages/RecordsPage'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return null
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (!user.emailVerified) return <Navigate to="/verify" state={{ verificationEmail: user.email }} replace />
  return children
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <ThreeBackground />
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Navbar />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<AuthPage />} />
            <Route path="/signup" element={<AuthPage />} />
            <Route path="/verify" element={<AuthPage />} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/records" element={<ProtectedRoute><RecordsPage /></ProtectedRoute>} />
            <Route path="/analyze" element={<ProtectedRoute><AnalysisDashboard /></ProtectedRoute>} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
