import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Compass, Layers, Search } from 'lucide-react'
import {
  UNIVERSE_DESTINATIONS,
  type UniverseWorldId,
} from '../../universe/universeConfig'
import { useCommandDeck } from '../commandDeck/useCommandDeck'

interface UniverseNavigationProps {
  activeWorld: UniverseWorldId
  onSelectWorld: (world: UniverseWorldId) => void
}

export const UniverseNavigation: React.FC<UniverseNavigationProps> = ({
  activeWorld,
  onSelectWorld,
}) => {
  const { isOpen: isDeckOpen, openDeck, shortcutLabel } = useCommandDeck()

  return (
    <>
      {/* Persistent Top Observatory HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 py-4 sm:px-6 md:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#08080c]/85 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-[#f2efe9] uppercase backdrop-blur-md transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Portfolio Scroll View</span>
              <span className="sm:hidden">Classic</span>
            </Link>

            <div className="hidden md:flex items-center gap-2 rounded-full border border-white/10 bg-[#08080c]/75 px-3.5 py-1.5 backdrop-blur-md">
              <Compass className="h-3.5 w-3.5 text-[#d4a373]" />
              <span className="font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
                Developer Universe
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => openDeck(e.currentTarget)}
              aria-label={`Open Command Deck (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isDeckOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#08080c]/85 px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-[#f2efe9] backdrop-blur-md transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Search className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
              <span className="hidden sm:inline uppercase">Command</span>
              <kbd className="hidden md:inline rounded border border-white/15 bg-[#050508] px-1.5 py-0.5 text-[9px] text-[#98938a]">
                {shortcutLabel}
              </kbd>
            </button>

            {activeWorld !== 'overview' && (
              <button
                type="button"
                onClick={() => onSelectWorld('overview')}
                className="inline-flex items-center gap-2 rounded-full border border-[#d4a373]/50 bg-[#d4a373]/15 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-[#e9c49a] uppercase backdrop-blur-md transition-colors hover:bg-[#d4a373]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <Layers className="h-3.5 w-3.5" />
                <span>Overview</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Bottom Persistent Destination Selector Dock */}
      <nav
        aria-label="Universe worlds navigation"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-40 px-3 sm:bottom-5 sm:px-6"
      >
        <div className="pointer-events-auto mx-auto flex max-w-fit items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-[#08080c]/88 p-1.5 backdrop-blur-md shadow-2xl">
          <button
            type="button"
            onClick={() => onSelectWorld('overview')}
            aria-current={activeWorld === 'overview' ? 'true' : undefined}
            className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
              activeWorld === 'overview'
                ? 'bg-[#f2efe9] text-[#060608] font-medium'
                : 'text-[#98938a] hover:text-[#f2efe9]'
            }`}
          >
            00 Core
          </button>

          {UNIVERSE_DESTINATIONS.map((dest) => {
            const active = activeWorld === dest.id
            return (
              <button
                key={dest.id}
                type="button"
                onClick={() => onSelectWorld(dest.id)}
                aria-current={active ? 'true' : undefined}
                className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                  active
                    ? 'bg-[#d4a373] text-[#060608] font-medium'
                    : 'text-[#98938a] hover:bg-white/[0.05] hover:text-[#f2efe9]'
                }`}
              >
                <span className="hidden sm:inline mr-1 opacity-75">{dest.index}</span>
                {dest.label}
              </button>
            )
          })}
        </div>
      </nav>
    </>
  )
}
