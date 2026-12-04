import { useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { CustomCursor } from './components/CustomCursor'
import { Preloader } from './components/Preloader'
import { prefersReducedMotion } from './lib/gsap'
import { HomePage } from './pages/HomePage'
import { LearningPage } from './pages/LearningPage'

export function App() {
  const location = useLocation()
  // Skip preloader if reduced motion is enabled or user opened a deep /learn/* route directly
  const [ready, setReady] = useState(
    () => prefersReducedMotion() || location.pathname.startsWith('/learn/')
  )

  return (
    <div className="relative min-h-screen bg-[#060608] text-[#f2efe9]">
      {/* Global 35mm fine film grain texture */}
      <div
        aria-hidden="true"
        className="film-grain pointer-events-none fixed inset-0 z-[800] opacity-[0.038]"
      />

      {/* Custom Magnetic Cursor (desktop fine-pointer only) */}
      <CustomCursor />

      {/* 3-Slice Cinematic Preloader (runs once on initial home entry) */}
      {!ready && <Preloader onComplete={() => setReady(true)} />}

      <Routes>
        <Route path="/" element={<HomePage ready={ready} />} />
        <Route path="/learn/:slug" element={<LearningPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
