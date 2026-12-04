import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { useCommandDeck } from '../components/commandDeck/useCommandDeck'
import { InformationPanel } from '../components/universe/InformationPanel'
import { UniverseNavigation } from '../components/universe/UniverseNavigation'
import { UniverseScene } from '../universe/UniverseScene'
import {
  UNIVERSE_DESTINATIONS,
  type UniverseWorldId,
} from '../universe/universeConfig'
import { PROFILE } from '../data/portfolio'
import { useBuildObservatory } from '../hooks/useBuildObservatory'
import { prefersReducedMotion } from '../lib/gsap'

const INTRO_STORAGE_KEY = 'db_universe_intro_seen'

function parseInitialWorld(param: string | null): UniverseWorldId {
  if (
    param === 'about' ||
    param === 'skills' ||
    param === 'projects' ||
    param === 'journey' ||
    param === 'contact'
  ) {
    return param
  }
  return 'overview'
}

export function UniversePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeWorld = parseInitialWorld(searchParams.get('world'))
  const { isOpen: isCommandDeckOpen } = useCommandDeck()
  const [activeSkillId, setActiveSkillId] = useState<string>('java')
  const [activeProjectIndex, setActiveProjectIndex] = useState<number>(0)
  const [activeJourneyIndex, setActiveJourneyIndex] = useState<number>(0)
  const {
    source: observatorySource,
    repos,
    errorReason: observatoryError,
    refresh: refreshObservatoryRepos,
  } = useBuildObservatory()

  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (prefersReducedMotion()) return false
    try {
      return window.sessionStorage.getItem(INTRO_STORAGE_KEY) !== '1'
    } catch {
      return false
    }
  })

  const dismissIntro = useCallback(() => {
    setShowIntro(false)
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
    } catch {
      // ignore storage errors
    }
  }, [])

  // Sync page title for Developer Universe
  useEffect(() => {
    const previousTitle = document.title
    document.title = `Developer Universe — ${PROFILE.firstName} ${PROFILE.lastName}`
    return () => {
      document.title = previousTitle
    }
  }, [])

  // Lightweight 1.4s observatory intro that never blocks repeat visits
  useEffect(() => {
    if (!showIntro) return
    const timer = window.setTimeout(dismissIntro, 1400)
    return () => window.clearTimeout(timer)
  }, [showIntro, dismissIntro])

  const handleSelectWorld = useCallback(
    (world: UniverseWorldId) => {
      const next = new URLSearchParams(searchParams)
      if (world === 'overview') {
        next.delete('world')
      } else {
        next.set('world', world)
      }
      setSearchParams(next, { replace: true })
    },
    [searchParams, setSearchParams]
  )

  // Keyboard shortcuts: Esc / 0 -> Overview, 1-5 -> Worlds, Left/Right -> Cycle
  useEffect(() => {
    if (isCommandDeckOpen) return

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const tag = target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return

      if (e.key === 'Escape' || e.key === '0') {
        handleSelectWorld('overview')
        return
      }

      if (e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1
        const dest = UNIVERSE_DESTINATIONS[idx]
        if (dest) handleSelectWorld(dest.id)
        return
      }

      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const order: UniverseWorldId[] = [
          'overview',
          ...UNIVERSE_DESTINATIONS.map((d) => d.id),
        ]
        const curIdx = order.indexOf(activeWorld)
        const nextIdx =
          e.key === 'ArrowRight'
            ? (curIdx + 1) % order.length
            : (curIdx - 1 + order.length) % order.length
        handleSelectWorld(order[nextIdx])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeWorld, handleSelectWorld, isCommandDeckOpen])

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#050508] text-[#f2efe9]">
      {/* Fullscreen Three.js Observatory + Fallback */}
      <UniverseScene
        activeWorld={activeWorld}
        activeSkillId={activeSkillId}
        repos={repos}
        activeProjectIndex={activeProjectIndex}
        activeJourneyIndex={activeJourneyIndex}
        onSelectWorld={handleSelectWorld}
        onSelectSkill={setActiveSkillId}
        onSelectProject={setActiveProjectIndex}
        onSelectJourney={setActiveJourneyIndex}
      />

      {/* Persistent Observatory Top Header & Bottom Destination Bar */}
      <UniverseNavigation
        activeWorld={activeWorld}
        onSelectWorld={handleSelectWorld}
      />

      {/* Overview Observatory Hint Card anchored top-right clear of 3D worlds */}
      {activeWorld === 'overview' && !showIntro && (
        <div className="pointer-events-none fixed right-4 top-18 z-20 hidden max-w-xs rounded-xl border border-white/10 bg-[#08080c]/75 p-4 backdrop-blur-md sm:right-6 md:block">
          <p className="font-mono text-[9.5px] tracking-[0.22em] text-[#d4a373] uppercase">
            OBSERVATORY MODE • {PROFILE.name}
          </p>
          <p className="mt-1 font-sans text-xs leading-relaxed text-[#98938a]">
            Select any illuminated world or constellation node to explore details. Press{' '}
            <code className="text-[#f2efe9]">1–5</code> to jump or{' '}
            <code className="text-[#f2efe9]">Esc</code> for overview.
          </p>
        </div>
      )}

      {/* World Details Information Panel */}
      <InformationPanel
        activeWorld={activeWorld}
        activeSkillId={activeSkillId}
        observatorySource={observatorySource}
        repos={repos}
        observatoryError={observatoryError}
        onRefreshRepos={refreshObservatoryRepos}
        activeProjectIndex={activeProjectIndex}
        activeJourneyIndex={activeJourneyIndex}
        onSelectWorld={handleSelectWorld}
        onSelectSkill={setActiveSkillId}
        onSelectProject={setActiveProjectIndex}
        onSelectJourney={setActiveJourneyIndex}
      />

      {/* Lightweight Skip-Immediately Initial Observatory Entrance */}
      {showIntro && (
        <div
          role="dialog"
          aria-label="Entering The Developer Universe"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050508]/95 px-6 text-center backdrop-blur-sm"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[#d4a373]/45 bg-[#d4a373]/10 text-[#d4a373]">
            <Compass className="h-5 w-5" />
          </div>
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#d4a373] uppercase">
            OBSERVATORY INITIALIZED
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f2efe9]">
            The Developer Universe
          </h1>
          <p className="mt-2 max-w-md font-sans text-xs sm:text-sm text-[#98938a]">
            Interactive 3D map of {PROFILE.name}&apos;s foundations, skills constellation,
            projects, and undergraduate journey.
          </p>
          <button
            type="button"
            onClick={dismissIntro}
            className="mt-6 rounded-full border border-white/20 bg-white/[0.04] px-5 py-2 font-mono text-[10.5px] tracking-[0.16em] text-[#f2efe9] uppercase transition-colors hover:border-[#d4a373] hover:text-[#d4a373]"
          >
            Enter Now →
          </button>
        </div>
      )}
    </main>
  )
}

export default UniversePage
