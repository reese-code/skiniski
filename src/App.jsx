import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import Home from './pages/Home.jsx'

// Home ships in the main bundle; the other pages download when first visited.
const About = lazy(() => import('./pages/About.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const Results = lazy(() => import('./pages/Results.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))

function App() {
  return (
    <div className="min-h-screen">
      <SmoothScroll />
      <div
        className="relative z-10 min-h-screen bg-background"
        style={{ marginBottom: 'var(--footer-height, 0px)' }}
      >
        <Navbar />
        {/* Tall fallback so the footer stays covered while a page downloads. */}
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/results" element={<Results />} />
          </Routes>
        </Suspense>
      </div>
      <Footer />
    </div>
  )
}

export default App
