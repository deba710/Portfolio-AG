import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Compass, FileText, Menu, Search, X } from 'lucide-react'
import { NAV_CHAPTERS, PROFILE } from '../data/portfolio'
import { useCommandDeck } from './commandDeck/useCommandDeck'
import { MagneticButton } from './MagneticButton'

interface NavbarProps {
  activeSection: string
  onNavigate: (id: string) => void
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { isOpen: isDeckOpen, openDeck, shortcutLabel } = useCommandDeck()

  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const handleLink = (id: string) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  const activeChapter =
    NAV_CHAPTERS.find((c) => c.id === activeSection) ?? NAV_CHAPTERS[0]

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[500] px-5 py-4 sm:px-8 md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Brand Monogram */}
          <MagneticButton
            onClick={() => handleLink('hero')}
            cursorLabel="TOP"
            ariaLabel="Scroll to top"
            className="pointer-events-auto group rounded-full border border-white/10 bg-[#08080b]/80 px-4 py-2 backdrop-blur-md hover:border-[#d4a373]/50"
          >
            <span className="font-display text-sm font-bold tracking-[0.14em] text-[#f2efe9]">
              {PROFILE.monogram}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] tracking-[0.18em] text-[#98938a] group-hover:text-[#d4a373] transition-colors">
              DEBANGAN
            </span>
          </MagneticButton>

          {/* Center subtle active chapter indicator */}
          <div className="pointer-events-auto hidden lg:flex items-center gap-2.5 rounded-full border border-white/10 bg-[#08080b]/75 px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4a373]" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase">
              {activeChapter.index} // {activeChapter.label}
            </span>
          </div>

          {/* Desktop nav links with refined active underline + indicator */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-[#08080b]/80 p-1.5 backdrop-blur-md"
          >
            {NAV_CHAPTERS.slice(1).map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-all duration-300 ease-[var(--ease-editorial)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                    isActive
                      ? 'bg-[#f2efe9] text-[#060608] font-medium'
                      : 'text-[#98938a] hover:bg-white/[0.04] hover:text-[#f2efe9]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <Link
              to="/resume"
              data-cursor-label="CV"
              className="rounded-full px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] text-[#98938a] uppercase transition-all duration-300 ease-[var(--ease-editorial)] hover:bg-white/[0.04] hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              Resume
            </Link>
            <Link
              to="/universe"
              data-cursor-label="3D"
              className="ml-0.5 inline-flex items-center gap-1.5 rounded-full border border-[#d4a373]/40 bg-[#d4a373]/12 px-3 py-1.5 font-mono text-[10.5px] tracking-[0.12em] text-[#e9c49a] uppercase transition-colors hover:bg-[#d4a373]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Compass className="h-3 w-3 text-[#d4a373]" />
              <span>Universe</span>
            </Link>
            <button
              type="button"
              onClick={(e) => openDeck(e.currentTarget)}
              aria-label={`Open Command Deck (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isDeckOpen}
              className="ml-0.5 inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] tracking-[0.1em] text-[#d8d3ca] transition-colors hover:border-[#d4a373]/50 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Search className="h-3 w-3 text-[#d4a373]" aria-hidden="true" />
              <span className="hidden xl:inline uppercase">Command</span>
              <kbd className="rounded border border-white/15 bg-[#060608] px-1.5 py-0.5 font-mono text-[9px] text-[#98938a]">
                {shortcutLabel}
              </kbd>
            </button>
          </nav>

          {/* Mobile Controls: Command Deck + Menu Trigger */}
          <div className="pointer-events-auto flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={(e) => {
                setMobileOpen(false)
                openDeck(e.currentTarget)
              }}
              aria-label={`Open Command Deck (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isDeckOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08080b]/85 text-[#d4a373] backdrop-blur-md transition-colors hover:border-[#d4a373]/60 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08080b]/85 text-[#f2efe9] backdrop-blur-md transition-colors hover:border-[#d4a373]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Right-edge vertical chapter indicator rail */}
      <aside
        aria-label="Chapter progress"
        className="pointer-events-none fixed right-3 top-1/2 z-[450] hidden -translate-y-1/2 xl:flex flex-col items-end gap-3"
      >
        {NAV_CHAPTERS.map((chapter) => {
          const isActive = activeSection === chapter.id
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => handleLink(chapter.id)}
              aria-label={`Jump to ${chapter.label}`}
              className="pointer-events-auto group flex items-center gap-2.5 rounded-full py-0.5 pl-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <span
                className={`font-mono text-[10px] tracking-[0.18em] uppercase transition-all duration-300 ${
                  isActive
                    ? 'opacity-100 text-[#d4a373]'
                    : 'opacity-0 group-hover:opacity-80 text-[#98938a]'
                }`}
              >
                {chapter.label}
              </span>
              <span
                className={`block transition-all duration-300 rounded-full ${
                  isActive
                    ? 'h-6 w-1 bg-[#d4a373]'
                    : 'h-2 w-1 bg-white/20 group-hover:bg-white/60'
                }`}
              />
            </button>
          )
        })}
      </aside>

      {/* Fullscreen mobile drawer with smooth open/close transition */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-[490] flex flex-col justify-between bg-[#060608]/95 px-6 pb-10 pt-24 backdrop-blur-xl transition-all duration-300 ease-[var(--ease-editorial)] md:hidden motion-reduce:transition-none ${
          mobileOpen
            ? 'pointer-events-auto opacity-100 translate-y-0'
            : 'pointer-events-none opacity-0 -translate-y-3'
        }`}
      >
        <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
          {NAV_CHAPTERS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => handleLink(item.id)}
                className={`flex items-baseline justify-between border-b border-white/10 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                  isActive ? 'text-[#d4a373]' : 'text-[#f2efe9]'
                }`}
              >
                <span className="font-display text-3xl font-semibold tracking-tight">
                  {item.label}
                </span>
                <span className="font-mono text-xs tracking-[0.2em] text-[#98938a]">
                  {item.index}
                </span>
              </button>
            )
          })}
          <Link
            to="/resume"
            onClick={() => setMobileOpen(false)}
            tabIndex={mobileOpen ? 0 : -1}
            className="mt-2 flex items-center justify-between rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3.5 font-mono text-xs tracking-[0.16em] text-[#f2efe9] uppercase"
          >
            <span className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#d4a373]" />
              Printable Resume (PDF)
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#98938a]" />
          </Link>
          <Link
            to="/universe"
            onClick={() => setMobileOpen(false)}
            tabIndex={mobileOpen ? 0 : -1}
            className="mt-2 flex items-center justify-between rounded-xl border border-[#d4a373]/45 bg-[#d4a373]/12 px-4 py-3.5 font-mono text-xs tracking-[0.16em] text-[#e9c49a] uppercase"
          >
            <span className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[#d4a373]" />
              Enter Developer Universe (3D)
            </span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </nav>

        <div className="flex items-center justify-between border-t border-white/10 pt-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
              DIRECT CONTACT
            </p>
            <a
              href={`mailto:${PROFILE.links.email}`}
              tabIndex={mobileOpen ? 0 : -1}
              className="font-sans text-sm text-[#f2efe9]"
            >
              {PROFILE.links.email}
            </a>
          </div>
          <a
            href={PROFILE.links.github}
            target="_blank"
            rel="noreferrer"
            tabIndex={mobileOpen ? 0 : -1}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-[#f2efe9]"
          >
            GitHub <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </>
  )
}
