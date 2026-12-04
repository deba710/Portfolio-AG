import React, { useEffect, useState } from 'react'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { NAV_CHAPTERS, PROFILE } from '../data/portfolio'
import { MagneticButton } from './MagneticButton'

interface NavbarProps {
  activeSection: string
  onNavigate: (id: string) => void
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [mobileOpen, setMobileOpen] = useState(false)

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
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[500] px-5 py-5 sm:px-8 md:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          {/* Brand Monogram */}
          <MagneticButton
            onClick={() => handleLink('hero')}
            cursorLabel="TOP"
            ariaLabel="Scroll to top"
            className="pointer-events-auto group rounded-full border border-white/10 bg-[#08080b]/75 px-4 py-2 backdrop-blur-md hover:border-[#d4a373]/50"
          >
            <span className="font-display text-sm font-bold tracking-[0.14em] text-[#f2efe9]">
              {PROFILE.monogram}
            </span>
            <span className="hidden sm:inline font-mono text-[10px] tracking-[0.18em] text-[#98938a] group-hover:text-[#d4a373] transition-colors">
              DEBANGAN
            </span>
          </MagneticButton>

          {/* Center live chapter pill */}
          <div className="pointer-events-auto hidden lg:flex items-center gap-3 rounded-full border border-white/10 bg-[#08080b]/70 px-4 py-1.5 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d4a373] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase">
              {activeChapter.index} // {activeChapter.label}
            </span>
          </div>

          {/* Desktop nav links */}
          <nav
            aria-label="Primary navigation"
            className="pointer-events-auto hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-[#08080b]/75 p-1.5 backdrop-blur-md"
          >
            {NAV_CHAPTERS.slice(1).map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                    isActive
                      ? 'bg-[#f2efe9] text-[#060608] font-medium shadow-[0_0_16px_rgba(242,239,233,0.16)]'
                      : 'text-[#98938a] hover:bg-white/[0.04] hover:text-[#f2efe9]'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="pointer-events-auto flex md:hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08080b]/85 text-[#f2efe9] backdrop-blur-md transition-colors hover:border-[#d4a373]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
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
                className={`font-mono text-[10px] tracking-[0.18em] uppercase transition-all ${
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
        className={`fixed inset-0 z-[490] flex flex-col justify-between bg-[#060608]/95 px-6 pb-10 pt-24 backdrop-blur-xl transition-all duration-300 md:hidden ${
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
