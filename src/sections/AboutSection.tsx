import React, { useCallback, useRef } from 'react'
import { Compass, Cpu, Layers, MapPin } from 'lucide-react'
import { FibonacciText } from '../components/FibonacciExit'
import { FragmentTransitionStage } from '../components/FragmentTransitionStage'
import { SpotlightSurface } from '../components/MotionPrimitives'
import { ABOUT_PILLARS, PROFILE } from '../data/portfolio'
import { FRAGMENT_PRESETS } from '../lib/fragments'
import { gsap, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'
import { useFibonacciExit } from '../lib/useFibonacciExit'

const PILLAR_ICONS = [Cpu, Compass, Layers]

const ABOUT_QUOTE =
  'I am building my foundations in computer science step by step—learning Java, OOP, and web fundamentals while exploring how databases, APIs, and thoughtful software fit together.'

export const AboutSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null)
  const reduced = prefersReducedMotion()

  // Golden-angle spiral word dispersion triggered cleanly during About's exit phase
  useFibonacciExit(sectionRef)

  const handleSetupAboutTimeline = useCallback(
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
      const incomingRatio = 90 / 175
      const revealStart = preTearDuration * incomingRatio
      const storyDur = preTearDuration * (1 - incomingRatio)

      const scopes = Array.from(
        stageEl.querySelectorAll<HTMLElement>('[data-about-scope]')
      )

      scopes.forEach((scope) => {
        const inner = scope.querySelector('[data-about-inner]')
        const topRule = scope.querySelector('[data-about-rule]')
        const eyebrow = scope.querySelector('[data-about-eyebrow]')
        const quote = scope.querySelector<HTMLElement>('[data-about-quote]')
        const subtitle = scope.querySelector('[data-about-subtitle]')
        const badge = scope.querySelector('[data-about-badge]')
        const pillars = scope.querySelectorAll('[data-about-pillar]')

        if (inner) {
          tl.fromTo(
            inner,
            { scale: 0.945, filter: 'brightness(0.62)' },
            {
              scale: 1,
              filter: 'brightness(1)',
              duration: revealStart,
              ease: 'power2.out',
            },
            0
          )
        }

        if (topRule) {
          tl.fromTo(
            topRule,
            { scaleX: 0, transformOrigin: 'left center' },
            { scaleX: 1, duration: storyDur * 0.42, ease: MOTION.ease.dramatic },
            revealStart * 0.48
          )
        }

        if (eyebrow) {
          tl.fromTo(
            eyebrow,
            { y: 12, opacity: 0 },
            { y: 0, opacity: 1, duration: storyDur * 0.3, ease: MOTION.ease.editorial },
            revealStart * 0.55
          )
        }

        // Word-by-word editorial luminance scrub
        if (quote) {
          const words = Array.from(quote.querySelectorAll<HTMLElement>('.fib-word'))
          if (words.length) {
            gsap.set(words, { opacity: 0.24, y: 5 })
            tl.to(
              words,
              {
                opacity: 1,
                y: 0,
                stagger: storyDur * 0.022,
                duration: storyDur * 0.4,
                ease: 'power2.out',
              },
              revealStart * 0.6
            )
          }
        }

        if (subtitle) {
          tl.fromTo(
            subtitle,
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: storyDur * 0.32, ease: MOTION.ease.editorial },
            revealStart * 0.72
          )
        }

        if (badge) {
          tl.fromTo(
            badge,
            { y: 16, opacity: 0 },
            { y: 0, opacity: 1, duration: storyDur * 0.32, ease: MOTION.ease.editorial },
            revealStart * 0.78
          )
        }

        // Staggered architectural pillars with subtle depth slide
        if (pillars.length) {
          tl.fromTo(
            pillars,
            { x: 24, y: 18, opacity: 0 },
            {
              x: 0,
              y: 0,
              opacity: 1,
              stagger: storyDur * 0.09,
              duration: storyDur * 0.38,
              ease: MOTION.ease.editorial,
            },
            revealStart * 0.45
          )
        }
      })
    },
    []
  )

  const renderAboutStage = (isReplica: boolean) => (
    <div
      data-about-scope={isReplica ? 'replica' : 'intact'}
      className="relative flex h-full w-full flex-col justify-between bg-[#09090d] editorial-grid-bg px-5 pb-6 pt-22 sm:px-8 sm:pb-10 sm:pt-26 md:px-12 lg:px-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 76% 26%, rgba(212, 163, 115, 0.085), transparent 48%), radial-gradient(circle at 18% 82%, rgba(111, 134, 149, 0.08), transparent 46%)',
        }}
      />

      <div
        data-about-inner
        className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between"
      >
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
            <span className="text-[#d4a373]">02 // ABOUT DEBANGAN</span>
            <span>IDENTITY &amp; FIRST PRINCIPLES</span>
            <span className="hidden sm:inline">{PROFILE.education.institution}</span>
          </div>
          <div data-about-rule className="h-px w-full bg-white/12" />
        </div>

        {/* Center Editorial Composition */}
        <div className="my-auto grid grid-cols-1 items-center gap-5 sm:gap-8 py-2 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 space-y-3.5 sm:space-y-5">
            <p
              data-about-eyebrow
              className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#d4a373] uppercase"
            >
              First-Year CSE Undergraduate • Disciplined Craft
            </p>

            <h2
              data-about-quote
              className="font-display text-xl sm:text-3xl lg:text-[2.45rem] font-semibold leading-[1.16] tracking-[-0.025em] text-[#f2efe9]"
            >
              <FibonacciText text={ABOUT_QUOTE} />
            </h2>

            <p
              data-about-subtitle
              className="hidden sm:block font-serif italic text-lg sm:text-xl text-[#98938a]"
            >
              Focused on clarity over shortcuts—writing code I can explain line by line.
            </p>

            <div
              data-about-badge
              className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1"
            >
              <span className="rounded-full border border-[#d4a373]/40 bg-[#d4a373]/10 px-3 py-1 sm:px-4 sm:py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-[#e9c49a] uppercase">
                {PROFILE.education.degree}
              </span>
              <span className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 sm:px-4 sm:py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.12em] text-[#98938a] uppercase">
                {PROFILE.education.year}
              </span>
              <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.02] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#98938a] uppercase">
                <MapPin className="h-3 w-3 text-[#d4a373]" />
                {PROFILE.education.location}
              </span>
            </div>
          </div>

          {/* Right: 3 Interactive Spotlight Pillars */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-2.5 sm:gap-3.5">
            {ABOUT_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length]
              return (
                <SpotlightSurface
                  key={pillar.code}
                  as="article"
                  className="group rounded-sm border border-white/10 bg-[#0d0d13]/95 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a373]/45"
                >
                  <div data-about-pillar className="p-3 sm:p-4.5">
                    <div className="mb-1 sm:mb-2 flex items-center justify-between">
                      <span className="font-mono text-[9px] sm:text-[10px] tracking-[0.2em] text-[#d4a373]">
                        {pillar.code}
                      </span>
                      <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#98938a] transition-colors group-hover:text-[#d4a373]" />
                    </div>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#f2efe9] group-hover:text-[#e9c49a] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 hidden sm:block font-sans text-xs sm:text-[13px] leading-relaxed text-[#98938a]">
                      {pillar.body}
                    </p>
                    <div className="mt-2.5 hidden sm:block h-px w-8 bg-[#d4a373]/30 transition-all duration-300 group-hover:w-16 group-hover:bg-[#d4a373]" />
                  </div>
                </SpotlightSurface>
              )
            })}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-3.5 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
          <span>LEARNING: JAVA • OOP • HTML • CSS • JS FUNDAMENTALS</span>
          <span className="hidden sm:inline text-[#f2efe9]/70">
            NEXT: LEARNING STACK
          </span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-label="About Debangan Bera"
      className={`relative ${reduced ? '' : '-mt-[190vh]'}`}
      style={{ zIndex: 50 }}
    >
      {!reduced && (
        <span
          data-section-anchor="about"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 block h-px w-px"
          style={{ top: '90vh' }}
        />
      )}

      <FragmentTransitionStage
        preTearVh={175}
        tearVh={90}
        preset={FRAGMENT_PRESETS.aboutToSkills}
        zIndex={50}
        onSetupTimeline={handleSetupAboutTimeline}
        renderStage={renderAboutStage}
      />
    </section>
  )
}
