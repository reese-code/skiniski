import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'
import Results from './pages/Results.jsx'
import Services from './pages/Services.jsx'

function App() {
  return (
    <div className="min-h-screen">
      <SmoothScroll />
      <div
        className="relative z-10 min-h-screen bg-background"
        style={{ marginBottom: 'var(--footer-height, 0px)' }}
      >
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}

export default App
