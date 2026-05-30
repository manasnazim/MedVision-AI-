import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import ThreeBackground from './components/ThreeBackground'
import LandingPage from './pages/LandingPage'
import AnalysisDashboard from './pages/AnalysisDashboard'

function App() {
  return (
    <Router>
      <ThreeBackground />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/analyze" element={<AnalysisDashboard />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
