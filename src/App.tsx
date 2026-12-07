import { lazy, Suspense, useCallback, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { PortfolioChatbot } from './components/chat/PortfolioChatbot'
import { CommandDeck } from './components/commandDeck/CommandDeck'
import { CommandDeckProvider } from './components/commandDeck/CommandDeckProvider'
import { CustomCursor } from './components/CustomCursor'
import { PageLoader } from './components/PageLoader'
import { HomePage } from './pages/HomePage'
import { LearningPage } from './pages/LearningPage'
import { ResumePage } from './pages/ResumePage'

const UniversePage = lazy(() => import('./pages/UniversePage'))

export function App() {
  const [loaderReady, setLoaderReady] = useState(false)
  const handleLoaderComplete = useCallback(() => {
    setLoaderReady(true)
  }, [])

  return (
    <CommandDeckProvider>
      <div className="relative min-h-screen bg-[#060608] text-[#f2efe9]">
        <PageLoader onComplete={handleLoaderComplete} />

        {/* Subtle 35mm fine film grain texture */}
        <div
          aria-hidden="true"
          className="film-grain pointer-events-none fixed inset-0 z-[800] opacity-[0.032]"
        />

        {/* Custom Magnetic Cursor (desktop fine-pointer only) */}
        <CustomCursor />

        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#060608] font-mono text-xs tracking-[0.2em] text-[#d4a373] uppercase">
              Initializing Observatory...
            </div>
          }
        >
          <Routes>
            <Route path="/" element={<HomePage loaderReady={loaderReady} />} />
            <Route path="/resume" element={<ResumePage />} />
            <Route path="/universe" element={<UniversePage />} />
            <Route path="/learn/:slug" element={<LearningPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>

        <CommandDeck />
        <PortfolioChatbot />
      </div>
    </CommandDeckProvider>
  )
}

export default App
