import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, Code, Compass, GraduationCap, Sparkles } from 'lucide-react'
import {
  HairlineDraw,
  LineMaskHeading,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { JOURNEY_MILESTONES, PROFILE } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

const MILESTONE_ICONS = [GraduationCap, Code, Sparkles, Compass, BookOpen]

export const JourneySection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0)
  const timelineWrapRef = useRef<HTMLDivElement>(null)
  const spineFillRef = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  const activeId = JOURNEY_MILESTONES[activeIndex]?.id ?? JOURNEY_MILESTONES[0].id

  useEffect(() => {
    const wrap = timelineWrapRef.current
    const spine = spineFillRef.current
    if (!wrap || !spine || reduced) return

    const mobile = isMobileViewport()

    const ctx = gsap.context(() => {
      // Progressive vertical timeline spine draw as reader scrolls through milestones
      gsap.fromTo(
        spine,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 72%',
            end: 'bottom 76%',
            scrub: 0.6,
          },
        }
      )

      const items = wrap.querySelectorAll<HTMLElement>('[data-milestone-item]')
      items.forEach((item, idx) => {
        const card = item.querySelector<HTMLElement>('[data-milestone-card]')
        const connector = item.querySelector<HTMLElement>('[data-milestone-connector]')
        const isLeft = idx % 2 === 0

        if (connector) {
          gsap.fromTo(
            connector,
            { scaleX: 0, transformOrigin: isLeft ? 'right center' : 'left center' },
            {
              scaleX: 1,
              duration: MOTION.duration.base,
              ease: MOTION.ease.editorial,
              clearProps: 'transform',
              scrollTrigger: {
                trigger: item,
                start: 'top 80%',
                once: true,
              },
            }
          )
        }

        if (card) {
          gsap.fromTo(
            card,
            {
              y: mobile ? MOTION.distance.subtle : MOTION.distance.standard,
              opacity: 0,
              ...(mobile
                ? {}
                : { rotationY: isLeft ? 5 : -5, transformPerspective: 1100 }),
            },
            {
              y: 0,
              opacity: 1,
              ...(mobile ? {} : { rotationY: 0 }),
              duration: MOTION.duration.base,
              ease: MOTION.ease.editorial,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: item,
                start: 'top 82%',
                once: true,
              },
            }
          )
        }

        gsap.timeline({
          scrollTrigger: {
            trigger: item,
            start: 'top 56%',
            end: 'bottom 44%',
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          },
        })
      })
    }, wrap)

    return () => ctx.revert()
  }, [reduced])

  return (
    <section
      id="journey"
      aria-label="Education and learning journey"
      className="relative border-t border-white/8 bg-[#060609] editorial-grid-bg px-5 py-24 sm:px-8 sm:py-28 md:px-12 lg:px-16 xl:px-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 26% 24%, rgba(212, 163, 115, 0.06), transparent 48%), radial-gradient(circle at 76% 74%, rgba(111, 134, 149, 0.055), transparent 46%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Top Metadata + Education Anchor */}
        <RevealMask className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span className="text-[#d4a373]">05 // EDUCATION &amp; JOURNEY</span>
          <span>YEAR 01 CHRONOLOGY</span>
        </RevealMask>

        <HairlineDraw className="mb-12 h-px w-full bg-white/10" />

        <div className="mb-16 grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7 space-y-4">
            <RevealMask>
              <p className="font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#d4a373] uppercase">
                {PROFILE.education.year}
              </p>
            </RevealMask>

            <LineMaskHeading
              as="h2"
              className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.02] tracking-[-0.03em] text-[#f2efe9]"
            >
              Foundations in Motion
            </LineMaskHeading>

            <RevealMask delay={0.08}>
              <p className="max-w-xl font-sans text-sm sm:text-base leading-relaxed text-[#98938a]">
                An authentic timeline of my undergraduate journey at{' '}
                <span className="text-[#f2efe9]">{PROFILE.education.institution}</span>
                —documenting Java &amp; web fundamentals, curiosity toward backend systems and
                SQL, Artificial Intelligence as a future interest, and open milestone slots.
              </p>
            </RevealMask>
          </div>

          <RevealMask delay={0.12} className="lg:col-span-5">
            <SpotlightSurface tilt maxTilt={2.2} className="rounded-xl border border-white/12 bg-[#0b0b11]/95 p-5 sm:p-6 space-y-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase">
                <span>ACADEMIC DEGREE</span>
                <span>STAGE {String(activeIndex + 1).padStart(2, '0')} OF {String(JOURNEY_MILESTONES.length).padStart(2, '0')}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f2efe9]">
                {PROFILE.education.degree}
              </h3>
              <p className="font-sans text-sm text-[#98938a]">
                {PROFILE.education.institution}
              </p>
              <div className="border-t border-white/10 pt-3.5 flex flex-wrap gap-2">
                <span className="rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] text-[#f2efe9]/80">
                  {PROFILE.education.year}
                </span>
                <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-3 py-1 font-mono text-[10px] text-[#e9c49a]">
                  CSE Department
                </span>
              </div>
            </SpotlightSurface>
          </RevealMask>
        </div>

        {/* Scroll-Drawn Chronological Timeline */}
        <div ref={timelineWrapRef} className="relative mx-auto max-w-5xl">
          {/* Vertical Spine Track */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-4 top-4 w-px bg-white/10 md:left-1/2 md:-translate-x-1/2"
          >
            <div
              ref={spineFillRef}
              className="h-full w-full bg-gradient-to-b from-[#d4a373] via-[#e9c49a] to-[#6f8695]"
            />
          </div>

          <div className="space-y-8 sm:space-y-10">
            {JOURNEY_MILESTONES.map((item, idx) => {
              const Icon = MILESTONE_ICONS[idx % MILESTONE_ICONS.length]
              const isLeft = idx % 2 === 0
              const isActive = activeId === item.id

              return (
                <div
                  key={item.id}
                  data-milestone-item
                  data-milestone-id={item.id}
                  className="relative grid grid-cols-1 md:grid-cols-2 md:gap-12"
                >
                  {/* Spine Node Dot */}
                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-label={`Focus milestone: ${item.title}`}
                    className={`absolute left-4 top-6 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border transition-all duration-300 md:left-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                      isActive
                        ? 'scale-110 border-[#d4a373] bg-[#d4a373] text-[#060608]'
                        : 'border-white/20 bg-[#0b0b10] text-[#98938a] hover:border-[#d4a373]/60'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </button>

                  {/* Restrained Horizontal Branch Line */}
                  <span
                    data-milestone-connector
                    aria-hidden="true"
                    className={`hidden md:block absolute top-10 h-px w-8 bg-[#d4a373]/40 ${
                      isLeft ? 'right-1/2 mr-4' : 'left-1/2 ml-4'
                    }`}
                  />

                  {/* Card */}
                  <div
                    data-milestone-card
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`pl-12 md:pl-0 ${
                      isLeft
                        ? 'md:col-start-1 md:pr-8 md:text-right'
                        : 'md:col-start-2 md:pl-8 md:text-left'
                    }`}
                  >
                    <SpotlightSurface
                      as="article"
                      tilt
                      maxTilt={2.4}
                      className={`rounded-xl border transition-[border-color,background-color] duration-300 ${
                        isActive
                          ? 'border-[#d4a373]/50 bg-[#0f0f17]'
                          : 'border-white/10 bg-[#0a0a0f]/95 hover:border-white/25'
                      }`}
                    >
                      <div className="p-5 sm:p-6">
                        <div
                          className={`flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.2em] uppercase ${
                            isLeft ? 'md:justify-end' : 'md:justify-start'
                          }`}
                        >
                          <span className="text-[#d4a373]">{item.period}</span>
                          <span className="text-white/25">•</span>
                          <span
                            className={
                              item.isEditableSlot ? 'text-[#e9c49a]' : 'text-[#98938a]'
                            }
                          >
                            {item.tag}
                          </span>
                        </div>

                        <h4 className="mt-2.5 font-display text-xl font-semibold text-[#f2efe9]">
                          {item.title}
                        </h4>
                        <p className="mt-1 font-mono text-[11px] text-[#6f8695]">
                          {item.subtitle}
                        </p>
                        <p className="mt-3 font-sans text-sm leading-relaxed text-[#98938a]">
                          {item.description}
                        </p>

                        <div
                          className={`mt-4 flex flex-wrap gap-1.5 ${
                            isLeft ? 'md:justify-end' : 'md:justify-start'
                          }`}
                        >
                          {item.highlights.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-[#f2efe9]/80"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </SpotlightSurface>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
