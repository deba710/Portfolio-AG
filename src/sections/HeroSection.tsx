import React, { useEffect, useMemo, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownRight,
  ArrowUpRight,
  Compass,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
} from 'lucide-react'
import { HeroCoverArtwork } from '../components/HeroCoverArtwork'
import { MagneticButton } from '../components/MagneticButton'
import { PROFILE, SKILLS } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

interface HeroSectionProps {
  onNavigate: (id: string) => void
}

// Play entrance choreography once per session so returning from routes feels immediate
let hasPlayedHeroEntrance = false

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null)

  const studyGroups = useMemo(
    () => [
      {
        label: 'Currently learning',
        items: SKILLS.filter((s) => s.focusLabel === 'Currently Learning'),
      },
      {
        label: 'Tools',
        items: SKILLS.filter((s) => s.focusLabel === 'Daily Tool'),
      },
      {
        label: 'Exploring',
        items: SKILLS.filter((s) => s.focusLabel === 'Exploring'),
        note: 'Future interest: AI',
      },
    ],
    []
  )

  useEffect(() => {
    const root = sectionRef.current
    if (!root) return

    const reduced = prefersReducedMotion()
    const mobile = isMobileViewport()
    const finePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches

    const coverEl = root.querySelector<HTMLElement>('[data-hero-cover]')
    const portraitEl = root.querySelector<HTMLElement>('[data-hero-portrait]')
    const portraitImgEl = root.querySelector<HTMLElement>('[data-hero-portrait-img]')
    const staggerEls = root.querySelectorAll<HTMLElement>('[data-hero-stagger]')

    const clearToVisible = () => {
      gsap.set(
        [
          coverEl,
          portraitEl,
          portraitImgEl,
          ...Array.from(staggerEls),
        ].filter(Boolean),
        {
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          clearProps: 'transform,clipPath,opacity',
        }
      )
    }

    if (reduced) {
      clearToVisible()
      return
    }

    const ctx = gsap.context(() => {
      if (hasPlayedHeroEntrance) {
        clearToVisible()
        return
      }
      hasPlayedHeroEntrance = true

      const tl = gsap.timeline({ defaults: { ease: MOTION.ease.editorial } })

      if (coverEl) {
        tl.fromTo(
          coverEl,
          { opacity: 0.2 },
          { opacity: 1, duration: 0.55, clearProps: 'opacity' },
          0
        )
      }

      // Refined masked portrait reveal + subtle settle
      if (portraitEl) {
        tl.fromTo(
          portraitEl,
          {
            opacity: 0,
            y: mobile ? 10 : 14,
            clipPath: 'inset(18% 0% 0% 0% round 16px)',
          },
          {
            opacity: 1,
            y: 0,
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 0.58,
            clearProps: 'transform,clipPath,opacity',
          },
          0.08
        )
      }

      if (portraitImgEl) {
        tl.fromTo(
          portraitImgEl,
          { scale: 1.045 },
          { scale: 1, duration: 0.72, clearProps: 'transform' },
          0.08
        )
      }

      if (staggerEls.length) {
        tl.fromTo(
          staggerEls,
          { opacity: 0, y: mobile ? 8 : 11 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.045,
            clearProps: 'transform,opacity',
          },
          0.16
        )
      }
    }, root)

    // Subtle pointer parallax & local coordinate glow contained inside Hero cover
    const parallaxEl = root.querySelector<HTMLImageElement>('[data-hero-cover-parallax]')
    const spotEl = root.querySelector<HTMLDivElement>('[data-hero-cover-spot]')

    let cleanupCoverPointer: (() => void) | undefined

    if (!mobile && finePointer && coverEl) {
      const parallaxX = parallaxEl
        ? gsap.quickTo(parallaxEl, 'x', { duration: 0.75, ease: 'power3.out' })
        : null
      const parallaxY = parallaxEl
        ? gsap.quickTo(parallaxEl, 'y', { duration: 0.75, ease: 'power3.out' })
        : null

      const onCoverPointerMove = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return
        const rect = coverEl.getBoundingClientRect()
        const localX = Math.max(0, Math.min(rect.width, e.clientX - rect.left))
        const localY = Math.max(0, Math.min(rect.height, e.clientY - rect.top))
        const nx = localX / Math.max(rect.width, 1) - 0.5
        const ny = localY / Math.max(rect.height, 1) - 0.5

        parallaxX?.(-nx * 9)
        parallaxY?.(-ny * 5.5)

        if (spotEl) {
          spotEl.style.setProperty('--cover-spot-x', `${localX.toFixed(1)}px`)
          spotEl.style.setProperty('--cover-spot-y', `${localY.toFixed(1)}px`)
          spotEl.style.opacity = '1'
        }
      }

      const onCoverPointerLeave = () => {
        parallaxX?.(0)
        parallaxY?.(0)
        if (spotEl) {
          spotEl.style.opacity = '0'
        }
      }

      coverEl.addEventListener('pointermove', onCoverPointerMove, { passive: true })
      coverEl.addEventListener('pointerleave', onCoverPointerLeave)

      cleanupCoverPointer = () => {
        coverEl.removeEventListener('pointermove', onCoverPointerMove)
        coverEl.removeEventListener('pointerleave', onCoverPointerLeave)
      }
    }

    return () => {
      cleanupCoverPointer?.()
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero introduction"
      className="relative flex min-h-screen w-full flex-col justify-center overflow-x-clip bg-[#060608] editorial-grid-bg px-4 pb-10 pt-20 sm:px-8 sm:pb-12 sm:pt-24 md:px-12 lg:px-16 xl:px-24"
    >
      <div className="relative z-10 mx-auto w-full max-w-6xl">
        {/* Top Metadata Marker */}
        <div
          data-hero-stagger
          className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase"
        >
          <span className="text-[#d4a373]">01 // PROFILE OBSERVATORY</span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3 w-3 text-[#d4a373]" aria-hidden="true" />
            {PROFILE.education.location}
          </span>
        </div>

        {/* Wide Original Cover Artwork (contained pointer response inside cover) */}
        <div
          data-hero-cover
          className="relative h-40 w-full overflow-hidden rounded-2xl border border-white/12 bg-[#07070b] shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:h-52 md:h-60 lg:h-[264px]"
        >
          <HeroCoverArtwork />

          {/* Restrained Horizon Context Label */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-10 hidden h-full items-start justify-end p-5 sm:flex md:p-6"
          >
            <div className="rounded-full border border-white/12 bg-[#060608]/75 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#c8c2b8] uppercase backdrop-blur-xs">
              {PROFILE.education.degree} • {PROFILE.education.year}
            </div>
          </div>
        </div>

        {/* Overlapping Portrait + Profile Identity & Introduction */}
        <div className="px-2 sm:px-6 md:px-8">
          <div className="flex flex-col gap-4 sm:gap-5 md:flex-row md:items-end md:gap-7">
            {/* Overlapping Portrait Frame */}
            <div
              data-hero-portrait
              data-cursor-label="DEBANGAN"
              className="relative z-20 -mt-14 h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-[#d4a373]/45 bg-[#0a0a0f] ring-[5px] ring-[#060608] shadow-[0_20px_48px_rgba(0,0,0,0.8)] sm:-mt-18 sm:h-36 sm:w-36 md:-mt-20 md:h-40 md:w-40"
            >
              {PROFILE.portrait.imageUrl && (
                <div className="relative h-full w-full overflow-hidden">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 34%, rgba(212, 163, 115, 0.16), rgba(14, 14, 22, 0.94) 68%, #060608 100%)',
                    }}
                  />
                  <img
                    data-hero-portrait-img
                    src={PROFILE.portrait.imageUrl}
                    alt={PROFILE.portrait.alt}
                    loading="eager"
                    fetchPriority="high"
                    className="relative z-10 h-full w-full object-cover"
                    style={{ objectFit: 'cover', objectPosition: '50% 16%' }}
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/4 bg-gradient-to-t from-[#060608]/80 to-transparent"
                  />
                </div>
              )}
            </div>

            {/* Name, Role & Institution */}
            <div data-hero-stagger className="min-w-0 flex-1 space-y-1.5 md:pb-1">
              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-[#d4a373] uppercase">
                {PROFILE.role}
              </p>
              <h1
                className="font-display font-extrabold uppercase leading-[0.96] tracking-[-0.03em] text-[#f2efe9]"
                style={{ fontSize: 'clamp(1.85rem, 3.8vw, 3.4rem)' }}
              >
                {PROFILE.name}
              </h1>
              <div className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2.5 font-sans text-xs sm:text-sm text-[#98938a]">
                <span className="inline-flex items-center gap-1.5 text-[#d8d3ca]">
                  <GraduationCap
                    className="h-3.5 w-3.5 shrink-0 text-[#d4a373]"
                    aria-hidden="true"
                  />
                  <span>{PROFILE.education.institution}</span>
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-white/25">
                  •
                </span>
                <span>{PROFILE.education.year}</span>
              </div>
            </div>
          </div>

          {/* Concise Human Summary */}
          <p
            data-hero-stagger
            className="mt-5 max-w-2xl font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#b5afa5]"
          >
            {PROFILE.intro}
          </p>

          {/* Compact Truthful Skill & Study Groups */}
          <div data-hero-stagger className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
            {studyGroups.map((group) => (
              <div
                key={group.label}
                className="rounded-xl border border-white/10 bg-[#0b0b10]/90 p-3.5 sm:p-4"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h2 className="font-mono text-[10px] font-medium tracking-[0.18em] text-[#d4a373] uppercase">
                    {group.label}
                  </h2>
                  {group.note && (
                    <span className="font-mono text-[9.5px] text-[#98938a]">
                      {group.note}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <Link
                      key={skill.id}
                      to={skill.route}
                      data-cursor-label="GUIDE"
                      className="group relative overflow-hidden rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[10.5px] text-[#d8d3ca] transition-[border-color,background-color,color] duration-200 ease-[var(--ease-editorial)] hover:border-[#d4a373]/55 hover:bg-[#d4a373]/10 hover:text-[#f2efe9] focus-visible:border-[#d4a373] focus-visible:bg-[#d4a373]/10 focus-visible:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] motion-reduce:transition-none"
                    >
                      <span>{skill.name}</span>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-2 bottom-0 h-px origin-left scale-x-0 bg-[#d4a373] transition-transform duration-200 ease-[var(--ease-editorial)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Primary Actions connecting to existing routes & chapters */}
          <div
            data-hero-stagger
            className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5"
          >
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <Link
                to="/universe"
                data-cursor-label="3D"
                className="group inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <Compass
                  className="h-3.5 w-3.5 transition-transform duration-500 group-hover:rotate-45 motion-reduce:transform-none"
                  aria-hidden="true"
                />
                <span>Explore the Universe</span>
              </Link>

              <MagneticButton
                onClick={() => onNavigate('projects')}
                cursorLabel="WORK"
                className="rounded-full border border-[#d4a373]/45 bg-[#d4a373]/10 px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#e9c49a] uppercase transition-colors hover:border-[#d4a373] hover:bg-[#d4a373]/20"
              >
                <FolderGit2 className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
                <span>View Projects</span>
              </MagneticButton>

              <Link
                to="/resume"
                data-cursor-label="CV"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#f2efe9] uppercase transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <FileText className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
                <span>Resume</span>
              </Link>

              <MagneticButton
                onClick={() => onNavigate('contact')}
                cursorLabel="CONTACT"
                className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#d8d3ca] uppercase transition-colors hover:border-[#d4a373]/60 hover:text-[#f2efe9]"
              >
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Contact</span>
              </MagneticButton>
            </div>

            <div className="flex items-center gap-4 font-mono text-[10.5px] tracking-[0.14em] uppercase">
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                data-cursor-label="GITHUB"
                className="editorial-link inline-flex items-center gap-1 text-[#98938a] transition-colors hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <span>{PROFILE.links.githubHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="editorial-link inline-flex items-center gap-1.5 text-[#d4a373] transition-colors hover:text-[#e9c49a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <span>About</span>
                <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
