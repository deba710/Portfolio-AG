import React, { useEffect, useRef } from 'react'
import { Compass, Cpu, GraduationCap, Layers, MapPin } from 'lucide-react'
import {
  HairlineDraw,
  LineMaskHeading,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { ABOUT_PILLARS, PROFILE } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

const PILLAR_ICONS = [Cpu, Compass, Layers]

const ABOUT_QUOTE =
  'I am building my foundations in computer science step by step—learning Java, OOP, and web fundamentals while exploring how databases, APIs, and thoughtful software fit together.'

export const AboutSection: React.FC = () => {
  const pillarsRef = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const container = pillarsRef.current
    if (!container || reduced) return

    const mobile = isMobileViewport()
    const items = container.querySelectorAll<HTMLElement>('[data-about-pillar]')
    if (!items.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        {
          y: mobile ? MOTION.distance.subtle : MOTION.distance.standard,
          opacity: 0,
          ...(mobile ? {} : { rotationX: 6, transformPerspective: 1000 }),
        },
        {
          y: 0,
          opacity: 1,
          ...(mobile ? {} : { rotationX: 0 }),
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.normal,
          ease: MOTION.ease.editorial,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: container,
            start: 'top 84%',
            once: true,
          },
        }
      )

      if (!mobile) {
        gsap.to(container, {
          y: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        })
      }
    }, container)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      id="about"
      aria-label="About Debangan Bera"
      className="relative border-t border-white/8 bg-[#09090d] editorial-grid-bg px-5 py-24 sm:px-8 sm:py-28 md:px-12 lg:px-16 xl:px-24"
    >
      {/* Restrained ambient lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 78% 24%, rgba(212, 163, 115, 0.06), transparent 48%), radial-gradient(circle at 18% 82%, rgba(111, 134, 149, 0.055), transparent 46%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Top Metadata Bar */}
        <RevealMask className="flex flex-wrap items-center justify-between gap-3 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span className="text-[#d4a373]">02 // ABOUT DEBANGAN</span>
          <span>IDENTITY &amp; FIRST PRINCIPLES</span>
          <span className="hidden md:inline">{PROFILE.education.institution}</span>
        </RevealMask>

        <HairlineDraw className="mb-12 sm:mb-14 h-px w-full bg-white/10" />

        {/* Two-Column Editorial Narrative + Structured Pillars */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left: Narrative Statement + Academic Snapshot */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            <RevealMask>
              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-[#d4a373] uppercase">
                First-Year CSE Undergraduate • Disciplined Craft
              </p>
            </RevealMask>

            <LineMaskHeading
              as="h2"
              className="font-display text-2xl sm:text-3xl lg:text-[2.4rem] font-semibold leading-[1.18] tracking-[-0.025em] text-[#f2efe9]"
            >
              {ABOUT_QUOTE}
            </LineMaskHeading>

            <RevealMask delay={0.08} className="max-w-2xl space-y-4">
              <p className="font-serif italic text-xl sm:text-2xl text-[#e9c49a]/90">
                Focused on clarity over shortcuts—writing code I can explain line by line.
              </p>
              <p className="font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#98938a]">
                I am in my first year at{' '}
                <span className="text-[#f2efe9]">{PROFILE.education.institution}</span>, treating
                this stage seriously by strengthening programming logic, Object-Oriented
                Programming in Java, and core web structure before chasing complexity.
              </p>
            </RevealMask>

            {/* Academic Anchor Strip */}
            <RevealMask delay={0.14}>
              <div className="rounded-xl border border-white/10 bg-[#0d0d13]/85 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#d4a373]/30 bg-[#d4a373]/10 text-[#d4a373]">
                      <GraduationCap className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="font-display text-base sm:text-lg font-semibold text-[#f2efe9]">
                        {PROFILE.education.degree}
                      </p>
                      <p className="mt-0.5 font-sans text-xs sm:text-sm text-[#98938a]">
                        {PROFILE.education.institution} • {PROFILE.education.year}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#98938a] uppercase">
                    <MapPin className="h-3 w-3 text-[#d4a373]" />
                    <span>{PROFILE.education.location}</span>
                  </div>
                </div>

                {/* Actual Current Interests */}
                <div className="mt-5 flex flex-wrap gap-2 border-t border-white/8 pt-4">
                  {PROFILE.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-white/10 bg-white/[0.025] px-3 py-1 font-mono text-[10px] tracking-[0.08em] text-[#f2efe9]/80"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            </RevealMask>
          </div>

          {/* Right: 3 Numbered Study Pillars */}
          <div ref={pillarsRef} className="lg:col-span-5 grid grid-cols-1 gap-4">
            {ABOUT_PILLARS.map((pillar, idx) => {
              const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length]
              return (
                <SpotlightSurface
                  key={pillar.code}
                  as="article"
                  tilt
                  maxTilt={2.6}
                  className="group rounded-xl border border-white/10 bg-[#0d0d13]/95 transition-[border-color] duration-300 ease-[var(--ease-editorial)] hover:border-[#d4a373]/45"
                >
                  <div data-about-pillar className="p-5 sm:p-6">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase">
                        {pillar.code}
                      </span>
                      <Icon className="h-4 w-4 text-[#98938a] transition-colors group-hover:text-[#d4a373]" />
                    </div>
                    <h3 className="font-display text-lg font-semibold text-[#f2efe9] transition-colors group-hover:text-[#e9c49a]">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 font-sans text-xs sm:text-[13.5px] leading-relaxed text-[#98938a]">
                      {pillar.body}
                    </p>
                    <div className="mt-4 h-px w-8 bg-[#d4a373]/35 transition-all duration-300 ease-[var(--ease-editorial)] group-hover:w-16 group-hover:bg-[#d4a373]" />
                  </div>
                </SpotlightSurface>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
