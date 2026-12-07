import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { useCommandDeck } from '../components/commandDeck/useCommandDeck'
import { Navbar } from '../components/Navbar'
import { NAV_CHAPTERS } from '../data/portfolio'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap'
import { AboutSection } from '../sections/AboutSection'
import { ContactSection } from '../sections/ContactSection'
import { HeroSection } from '../sections/HeroSection'
import { JourneySection } from '../sections/JourneySection'
import { ProjectsSection } from '../sections/ProjectsSection'
import { SkillsSection } from '../sections/SkillsSection'

interface HomePageProps {
  loaderReady?: boolean
}

export function HomePage({ loaderReady = true }: HomePageProps) {
  const [activeSection, setActiveSection] = useState<string>('hero')
  const lenisRef = useRef<Lenis | null>(null)
  const location = useLocation()
  const { registerSectionNavigator } = useCommandDeck()

  // Initialize Lenis smooth scroll synchronized with GSAP ScrollTrigger
  useEffect(() => {
    const reduced = prefersReducedMotion()
    if (reduced) {
      ScrollTrigger.refresh()
      return
    }

    const lenis = new Lenis({
      duration: 1.08,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    })
    lenisRef.current = lenis

    const onScroll = () => {
      ScrollTrigger.update()
    }
    lenis.on('scroll', onScroll)

    const raf = (time: number) => {
      lenis.raf(time * 1000)
    }
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh()
      })
    }

    return () => {
      gsap.ticker.remove(raf)
      lenis.off('scroll', onScroll)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Track active chapter cleanly as normal-flow sections enter the reading viewport
  useEffect(() => {
    const updateActiveFromScroll = () => {
      const scrollY = window.scrollY
      const threshold = window.innerHeight * 0.36
      let current = 'hero'

      for (const chapter of NAV_CHAPTERS) {
        const anchor = document.getElementById(chapter.id)
        if (!anchor) continue
        const top = anchor.getBoundingClientRect().top + scrollY
        if (scrollY + threshold >= top) {
          current = chapter.id
        }
      }

      setActiveSection((prev) => (prev === current ? prev : current))
    }

    updateActiveFromScroll()
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true })
    window.addEventListener('resize', updateActiveFromScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll)
      window.removeEventListener('resize', updateActiveFromScroll)
    }
  }, [])

  const handleNavigate = useCallback((id: string) => {
    const targetEl = document.getElementById(id)
    if (!targetEl) return

    const targetY =
      id === 'hero'
        ? 0
        : Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 24)

    if (lenisRef.current && !prefersReducedMotion()) {
      lenisRef.current.scrollTo(targetY, {
        duration: 1.15,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      })
    } else {
      window.scrollTo({
        top: targetY,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      })
    }
  }, [])

  // Allow global Command Deck to jump smoothly between HomePage sections
  useEffect(() => {
    return registerSectionNavigator(handleNavigate)
  }, [handleNavigate, registerSectionNavigator])

  // Support returning from /learn/* straight back to Skills (or any section)
  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null
    if (!state?.scrollTo) return

    const sectionId = state.scrollTo
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh()
      const targetEl = document.getElementById(sectionId)
      if (!targetEl) return
      const targetY = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 24)
      window.scrollTo({ top: targetY, behavior: 'auto' })
      if (lenisRef.current && !prefersReducedMotion()) {
        lenisRef.current.scrollTo(targetY, { immediate: true })
      }
      ScrollTrigger.update()
      setActiveSection(sectionId)
      window.history.replaceState({}, document.title)
    }, 80)

    return () => window.clearTimeout(timer)
  }, [location.state])

  return (
    <>
      <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

      <main id="main-content" className="relative">
        <HeroSection onNavigate={handleNavigate} ready={loaderReady} />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <JourneySection />
        <ContactSection onNavigate={handleNavigate} />
      </main>
    </>
  )
}
