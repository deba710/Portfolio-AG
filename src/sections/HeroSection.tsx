import React, { useCallback, useEffect, useRef } from 'react'
import { ArrowDownRight, ArrowUpRight, Mail, Sparkles } from 'lucide-react'
import { FragmentTransitionStage } from '../components/FragmentTransitionStage'
import { FRAGMENT_PRESETS } from '../lib/fragments'
import { HeroAmbientCanvas } from '../components/HeroAmbientCanvas'
import { MagneticButton } from '../components/MagneticButton'
import { PROFILE } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion, SplitText } from '../lib/gsap'

interface HeroSectionProps {
  ready: boolean
  onNavigate: (id: string) => void
}

export const HeroSection: React.FC<HeroSectionProps> = ({ ready, onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const splitInstancesRef = useRef<SplitText[]>([])

  // Initial entrance animation once Preloader finishes
  useEffect(() => {
    const root = sectionRef.current
    if (!root || !ready) return

    if (prefersReducedMotion()) {
      gsap.set(root.querySelectorAll('[data-hero-enter]'), {
        opacity: 1,
        y: 0,
        clipPath: 'none',
      })
      return
    }

    const ctx = gsap.context(() => {
      const intactScope = root.querySelector('[data-hero-scope="intact"]')
      if (!intactScope) return

      const displayLines = intactScope.querySelectorAll<HTMLElement>('[data-hero-display]')
      const chars: HTMLElement[] = []

      displayLines.forEach((line) => {
        // Ensure we don't double-split
        if (!line.dataset.splitted) {
          const split = SplitText.create(line, {
            type: 'chars',
            charsClass: 'hero-char inline-block will-change-transform',
          })
          line.dataset.splitted = 'true'
          splitInstancesRef.current.push(split)
          chars.push(...(split.chars as HTMLElement[]))
        } else {
          chars.push(...Array.from(line.querySelectorAll<HTMLElement>('.hero-char')))
        }
      })

      const portrait = intactScope.querySelector('[data-hero-portrait]')
      const nameBlock = intactScope.querySelector('[data-hero-name-block]')
      const metaItems = intactScope.querySelectorAll('[data-hero-meta]')
      const supportBlock = intactScope.querySelector('[data-hero-support]')
      const rules = intactScope.querySelectorAll('[data-hero-rule]')

      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })

      tl.fromTo(
        rules,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 0.9, stagger: 0.1 }
      )
        .fromTo(
          nameBlock,
          { opacity: 0 },
          { opacity: 1, duration: 0.35, ease: 'power2.out' },
          0.06
        )
        .fromTo(
          chars,
          { yPercent: 115, rotateX: 28 },
          {
            yPercent: 0,
            rotateX: 0,
            duration: 1.05,
            stagger: 0.032,
          },
          0.08
        )
        .fromTo(
          portrait,
          { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08, opacity: 0 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            opacity: 1,
            duration: 1.15,
            ease: 'power3.out',
          },
          0.2
        )
        .fromTo(
          metaItems,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.07 },
          0.32
        )
        .fromTo(
          supportBlock,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85 },
          0.42
        )
    }, root)

    return () => ctx.revert()
  }, [ready])

  // Cleanup SplitText instances on unmount (reset dataset flag for React StrictMode)
  useEffect(() => {
    const root = sectionRef.current
    return () => {
      splitInstancesRef.current.forEach((s) => s.revert())
      splitInstancesRef.current = []
      root?.querySelectorAll<HTMLElement>('[data-hero-display]').forEach((el) => {
        delete el.dataset.splitted
      })
    }
  }, [])

  // Setup scroll-driven Kinetic Vortex inside FragmentTransitionStage's pre-tear phase
  const handleSetupVortexTimeline = useCallback(
    (
      tl: gsap.core.Timeline,
      {
        stageEl,
        preTearDuration,
      }: {
        stageEl: HTMLDivElement
        intactEl: HTMLDivElement
        preTearDuration: number
        tearDuration: number
      }
    ) => {
      const mobile = isMobileViewport()
      const scopes = Array.from(stageEl.querySelectorAll<HTMLElement>('[data-hero-scope]'))

      scopes.forEach((scope) => {
        const displayLines = scope.querySelectorAll<HTMLElement>('[data-hero-display]')
        const allChars: HTMLElement[] = []

        displayLines.forEach((line) => {
          if (!line.dataset.splitted) {
            const split = SplitText.create(line, {
              type: 'chars',
              charsClass: 'hero-char inline-block will-change-transform',
            })
            line.dataset.splitted = 'true'
            splitInstancesRef.current.push(split)
            allChars.push(...(split.chars as HTMLElement[]))
          } else {
            allChars.push(...Array.from(line.querySelectorAll<HTMLElement>('.hero-char')))
          }
        })

        const total = Math.max(allChars.length, 1)
        const scaleFactor = mobile ? 0.48 : 1

        // Cycloid / spiral vortex trajectory for each individual letter
        allChars.forEach((char, idx) => {
          const norm = idx / Math.max(total - 1, 1)
          const parity = idx % 2 === 0 ? 1 : -1
          const phase = idx * 0.85
          const startAt = norm * (preTearDuration * 0.22)
          const travelDur = preTearDuration * (0.78 - norm * 0.08)

          const x1 = (-28 - norm * 42) * scaleFactor
          const y1 = Math.sin(phase) * 26 * scaleFactor
          const r1 = parity * (14 + norm * 10)

          const x2 = (-125 - norm * 165 - Math.cos(phase) * 32) * scaleFactor
          const y2 = (Math.sin(phase + 1.2) * (58 + norm * 42) - 24) * scaleFactor
          const r2 = parity * (42 + norm * 22)

          const x3 = (-265 - norm * 230) * scaleFactor
          const y3 = (-78 + Math.cos(phase + 2.1) * (72 + norm * 38)) * scaleFactor
          const r3 = parity * (76 + norm * 32)

          const keyframes: gsap.TweenVars[] = [
            {
              x: x1,
              y: y1,
              rotation: r1,
              scale: 0.88,
              opacity: 0.92,
              duration: travelDur * 0.3,
              ease: 'sine.inOut',
            },
            {
              x: x2,
              y: y2,
              rotation: r2,
              scale: 0.54,
              opacity: 0.56,
              ...(mobile ? {} : { filter: 'blur(2.5px)' }),
              duration: travelDur * 0.36,
              ease: 'sine.inOut',
            },
            {
              x: x3,
              y: y3,
              rotation: r3,
              scale: 0.2,
              opacity: 0.06,
              ...(mobile ? {} : { filter: 'blur(6px)' }),
              duration: travelDur * 0.34,
              ease: 'power2.in',
            },
          ]

          tl.fromTo(
            char,
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              ...(mobile ? {} : { filter: 'blur(0px)' }),
            },
            { keyframes, immediateRender: false },
            startAt
          )
        })

        // Portrait moves upward with gentle rotation & depth reduction
        const portrait = scope.querySelector('[data-hero-portrait]')
        if (portrait) {
          tl.to(
            portrait,
            {
              yPercent: mobile ? -24 : -38,
              xPercent: mobile ? 4 : 6,
              rotation: 2.8,
              scale: 0.9,
              opacity: 0.25,
              duration: preTearDuration * 0.95,
              ease: 'power2.inOut',
            },
            0
          )
        }

        // Supporting text & CTA disperse outward toward lower-right / fade cleanly
        const support = scope.querySelector('[data-hero-support]')
        if (support) {
          tl.to(
            support,
            {
              xPercent: mobile ? 6 : 12,
              yPercent: 28,
              opacity: 0,
              duration: preTearDuration * 0.72,
              ease: 'power2.in',
            },
            0.04
          )
        }

        // Top meta strip & bottom scroll hint fade upward
        const meta = scope.querySelectorAll('[data-hero-meta]')
        if (meta.length) {
          tl.to(
            meta,
            {
              y: -26,
              opacity: 0,
              duration: preTearDuration * 0.55,
              ease: 'power2.in',
            },
            0
          )
        }
      })
    },
    []
  )

  const renderHeroStage = (isReplica: boolean) => (
    <div
      data-hero-scope={isReplica ? 'replica' : 'intact'}
      className="relative flex h-full w-full flex-col justify-between bg-[#060608] editorial-grid-bg px-5 pb-7 pt-24 sm:px-8 sm:pb-10 sm:pt-28 md:px-12 lg:px-16"
    >
      {/* Subtle atmospheric glow & Three.js depth (live layer only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 38%, rgba(212, 163, 115, 0.085), transparent 52%), radial-gradient(circle at 82% 28%, rgba(111, 134, 149, 0.075), transparent 46%)',
        }}
      />
      {!isReplica && <HeroAmbientCanvas />}
      <div aria-hidden="true" className="cinema-vignette pointer-events-none absolute inset-0" />

      {/* Top Editorial Metadata Strip */}
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div
          data-hero-meta
          className="flex flex-wrap items-center justify-between gap-3 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] text-[#98938a] uppercase"
        >
          <span className="flex items-center gap-2 text-[#f2efe9]">
            <Sparkles className="h-3 w-3 text-[#d4a373]" />
            {PROFILE.education.degree} • 1st Year
          </span>
          <span className="hidden sm:inline text-[#98938a]">
            {PROFILE.education.institution}
          </span>
          <span className="text-[#d4a373]">01 // PROLOGUE</span>
        </div>
        <div data-hero-rule className="h-px w-full bg-white/10" />
      </div>

      {/* Main Hero Grid: Monumental Name + Portrait Placeholder */}
      <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Kinetic Typography + Intro + CTAs */}
        <div className="lg:col-span-8 flex flex-col justify-center">
          <p
            data-hero-meta
            className="mb-2 sm:mb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.26em] text-[#d4a373] uppercase"
          >
            {PROFILE.role}
          </p>

          <h1
            data-hero-name-block
            aria-label={PROFILE.name}
            className="font-display font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-[#f2efe9] select-none"
            style={{
              fontSize: 'clamp(2.25rem, 6.2vw, 5.95rem)',
              perspective: '900px',
            }}
          >
            <span data-hero-display className="block overflow-visible whitespace-nowrap">
              {PROFILE.firstName}
            </span>
            <span
              data-hero-display
              className="mt-1 block overflow-visible whitespace-nowrap text-[#f2efe9]/90"
            >
              {PROFILE.lastName}
              <span className="ml-2 inline-block font-serif italic font-normal text-[#d4a373] tracking-normal text-[0.42em] align-top">
                &rsquo;29
              </span>
            </span>
          </h1>

          {/* Supporting Introduction & CTA Buttons */}
          <div
            data-hero-support
            className="mt-4 sm:mt-8 max-w-2xl space-y-4 sm:space-y-6"
          >
            <p className="font-sans text-xs sm:text-base md:text-[17px] leading-relaxed text-[#98938a]">
              {PROFILE.intro}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-4">
              <MagneticButton
                onClick={() => onNavigate('projects')}
                cursorLabel="EXPLORE"
                className="rounded-full bg-[#f2efe9] px-5 py-2.5 sm:px-7 sm:py-3.5 font-mono text-[11px] sm:text-xs font-medium tracking-[0.16em] text-[#060608] uppercase hover:bg-[#d4a373]"
              >
                <span>Explore Works</span>
                <ArrowDownRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </MagneticButton>

              <MagneticButton
                onClick={() => onNavigate('contact')}
                cursorLabel="CONTACT"
                className="rounded-full border border-white/20 bg-white/[0.03] px-5 py-2.5 sm:px-7 sm:py-3.5 font-mono text-[11px] sm:text-xs tracking-[0.16em] text-[#f2efe9] uppercase hover:border-[#d4a373]/70 hover:text-[#d4a373]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Get in Touch</span>
              </MagneticButton>

              <MagneticButton
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                cursorLabel="GITHUB"
                className="hidden sm:inline-flex rounded-full border border-white/10 px-4 py-3 font-mono text-[11px] tracking-[0.16em] text-[#98938a] uppercase hover:border-white/30 hover:text-[#f2efe9]"
              >
                <span>{PROFILE.links.githubHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Right: Editorial Portrait Frame */}
        <div className="lg:col-span-4 flex justify-start lg:justify-end">
          <div
            data-hero-portrait
            data-cursor-label={isReplica ? undefined : 'DEBANGAN'}
            className="group relative w-full max-w-[175px] sm:max-w-[250px] lg:max-w-[335px] aspect-[4/5] sm:aspect-[3/4] overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b10] shadow-[0_24px_60px_rgba(0,0,0,0.65)] transition-[border-color,box-shadow] duration-500 hover:border-[#d4a373]/45 hover:shadow-[0_24px_70px_rgba(212,163,115,0.16)]"
          >
            {PROFILE.portrait.imageUrl ? (
              <div className="relative h-full w-full overflow-hidden">
                {/* Subtle studio backlight for transparent portrait depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500 group-hover:opacity-100 opacity-85"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 34%, rgba(212, 163, 115, 0.17), rgba(18, 18, 26, 0.92) 66%, #07070b 100%)',
                  }}
                />
                {/* Fine circular framing halo */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-[34%] h-[74%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4a373]/15 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:border-[#d4a373]/30"
                />
                <img
                  src={PROFILE.portrait.imageUrl}
                  alt={PROFILE.portrait.alt}
                  className="relative z-10 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  style={{ objectFit: 'cover', objectPosition: 'center' }}
                />
                {/* Soft lower vignette so blazer blends cleanly into dark editorial frame */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1/3 bg-gradient-to-t from-[#060608]/90 via-[#060608]/35 to-transparent"
                />
                {/* Subtle bottom editorial caption */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden sm:flex items-center justify-between px-4 pb-3 font-mono text-[9px] tracking-[0.18em] text-[#98938a] uppercase">
                  <span className="text-[#f2efe9]/85">DEBANGAN BERA</span>
                  <span className="text-[#d4a373]">CSE &rsquo;29</span>
                </div>
              </div>
            ) : (
              /* Architectural Portrait Placeholder */
              <div className="relative flex h-full w-full flex-col justify-between p-4 sm:p-5">
                {/* Subtle studio gradient */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-[#171720] via-[#0c0c11] to-[#060608]"
                />
                {/* Fine perspective crosshair lines */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 400"
                  className="absolute inset-0 h-full w-full opacity-35"
                >
                  <line x1="0" y1="200" x2="300" y2="200" stroke="#f2efe9" strokeOpacity="0.1" />
                  <line x1="150" y1="0" x2="150" y2="400" stroke="#f2efe9" strokeOpacity="0.1" />
                  <circle
                    cx="150"
                    cy="152"
                    r="44"
                    fill="none"
                    stroke="#d4a373"
                    strokeOpacity="0.55"
                    strokeDasharray="3 4"
                  />
                  <path
                    d="M 78 345 C 82 260, 218 260, 222 345"
                    fill="none"
                    stroke="#f2efe9"
                    strokeOpacity="0.24"
                    strokeWidth="1.2"
                  />
                  <circle cx="150" cy="152" r="76" fill="none" stroke="#f2efe9" strokeOpacity="0.08" />
                </svg>

                {/* Top Reticle Metadata */}
                <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-[#98938a] uppercase">
                  <span>FIG. 01 // PORTRAIT</span>
                  <span className="text-[#d4a373]">+ REC</span>
                </div>

                {/* Center Monogram Emblem */}
                <div className="relative z-10 my-auto flex flex-col items-center text-center">
                  <span className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#f2efe9]/25">
                    DB
                  </span>
                  <span className="mt-3 rounded-full border border-[#d4a373]/30 bg-[#d4a373]/10 px-3 py-1 font-mono text-[9px] tracking-[0.18em] text-[#d4a373] uppercase">
                    Portrait Placeholder
                  </span>
                </div>

                {/* Bottom Editable Prompt */}
                <div className="relative z-10 border-t border-white/10 pt-3">
                  <p className="font-mono text-[9px] leading-relaxed tracking-[0.14em] text-[#98938a] uppercase">
                    {PROFILE.portrait.placeholderHint}
                  </p>
                </div>
              </div>
            )}

            {/* Corner registration marks */}
            <span className="pointer-events-none absolute left-3.5 top-3.5 z-30 h-2.5 w-2.5 border-l border-t border-[#d4a373]/55" />
            <span className="pointer-events-none absolute right-3.5 top-3.5 z-30 h-2.5 w-2.5 border-r border-t border-[#d4a373]/55" />
            <span className="pointer-events-none absolute bottom-3.5 left-3.5 z-30 h-2.5 w-2.5 border-b border-l border-[#d4a373]/55" />
            <span className="pointer-events-none absolute bottom-3.5 right-3.5 z-30 h-2.5 w-2.5 border-b border-r border-[#d4a373]/55" />
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue */}
      <div className="relative z-10 mx-auto w-full max-w-7xl">
        <div data-hero-rule className="h-px w-full bg-white/10" />
        <div
          data-hero-meta
          className="mt-4 flex items-center justify-between font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase"
        >
          <span>{PROFILE.education.location}</span>
          <span className="flex items-center gap-2 text-[#f2efe9]/80">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#d4a373]" />
            Scroll to unravel &amp; fracture
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      ref={sectionRef}
      id="hero"
      aria-label="Hero introduction"
      className="relative"
    >
      <span
        data-section-anchor="hero"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 block h-px w-px"
      />
      <FragmentTransitionStage
        preTearVh={95}
        tearVh={90}
        preset={FRAGMENT_PRESETS.heroToAbout}
        zIndex={60}
        onSetupTimeline={handleSetupVortexTimeline}
        renderStage={renderHeroStage}
      />
    </section>
  )
}
