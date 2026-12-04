import React, { useEffect, useRef, useState } from 'react'
import { BookOpen, Code, Compass, GraduationCap, Sparkles } from 'lucide-react'
import { FragmentTransitionStage } from '../components/FragmentTransitionStage'
import {
  HairlineDraw,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { SectionEntryHold } from '../components/SectionEntryHold'
import { JOURNEY_MILESTONES, PROFILE } from '../data/portfolio'
import { FRAGMENT_PRESETS } from '../lib/fragments'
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
      // Progressive scroll-drawn vertical amber spine
      gsap.fromTo(
        spine,
        { scaleY: 0, transformOrigin: 'top center' },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 68%',
            end: 'bottom 72%',
            scrub: 0.6,
          },
        }
      )

      // Individual milestone horizontal slide + blur-to-focus + SVG branch connector
      const items = wrap.querySelectorAll<HTMLElement>('[data-milestone-item]')
      items.forEach((item, idx) => {
        const card = item.querySelector('[data-milestone-card]')
        const connector = item.querySelector('[data-milestone-connector]')
        const isLeft = idx % 2 === 0

        if (connector) {
          gsap.fromTo(
            connector,
            { scaleX: 0, transformOrigin: isLeft ? 'right center' : 'left center' },
            {
              scaleX: 1,
              duration: MOTION.duration.base,
              ease: MOTION.ease.dramatic,
              scrollTrigger: {
                trigger: item,
                start: 'top 78%',
                once: true,
              },
            }
          )
        }

        if (card) {
          gsap.fromTo(
            card,
            {
              x: mobile ? 0 : isLeft ? -26 : 26,
              y: mobile ? 18 : 22,
              opacity: 0,
              ...(mobile ? {} : { filter: 'blur(4px)' }),
            },
            {
              x: 0,
              y: 0,
              opacity: 1,
              ...(mobile ? {} : { filter: 'blur(0px)' }),
              duration: MOTION.duration.base,
              ease: MOTION.ease.editorial,
              clearProps: 'filter,transform',
              scrollTrigger: {
                trigger: item,
                start: 'top 80%',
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

  const renderJourneyExitPlate = () => (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#08080c] editorial-grid-bg px-5 pb-10 pt-24 sm:px-8 md:px-12 lg:px-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 45%, rgba(212, 163, 115, 0.09), transparent 52%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span className="text-[#d4a373]">05 // TRAJECTORY LOG</span>
          <span>YEAR 01 IN PROGRESS</span>
        </div>

        <div className="my-auto max-w-4xl space-y-6">
          <p className="font-mono text-[11px] tracking-[0.22em] text-[#d4a373] uppercase">
            Continuous Momentum
          </p>
          <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.02] tracking-[-0.03em] text-[#f2efe9]">
            Still in chapter one—
            <span className="block font-serif italic font-normal text-[#98938a] mt-2">
              focused on fundamentals, curiosity, and shipping real work.
            </span>
          </h3>
          <div className="flex flex-wrap gap-2.5 pt-2">
            {PROFILE.interests.map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-white/12 bg-white/[0.03] px-3.5 py-1.5 font-mono text-[10px] sm:text-[11px] tracking-[0.1em] text-[#f2efe9]/85"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase">
          <span>{PROFILE.education.institution}</span>
          <span className="text-[#f2efe9]/75">NEXT: EPILOGUE &amp; CONTACT</span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      id="journey"
      aria-label="Education and learning journey"
      className={`relative ${reduced ? '' : '-mt-[190vh]'}`}
      style={{ zIndex: 20 }}
    >
      {/* Opening 100vh Frame */}
      <SectionEntryHold anchorId="journey" overlapSelf={false} tearVh={90}>
        <div className="relative flex h-full w-full flex-col justify-between bg-[#060609] editorial-grid-bg px-5 pb-6 pt-22 sm:px-8 sm:pb-10 sm:pt-26 md:px-12 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 25% 32%, rgba(212, 163, 115, 0.085), transparent 50%), radial-gradient(circle at 80% 70%, rgba(111, 134, 149, 0.08), transparent 48%)',
            }}
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 sm:pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
              <span className="text-[#d4a373]">05 // LEARNING JOURNEY</span>
              <span>ACADEMIC &amp; STUDY TIMELINE</span>
            </div>

            <div className="my-auto grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                <p className="font-mono text-[11px] tracking-[0.22em] text-[#d4a373] uppercase">
                  {PROFILE.education.year}
                </p>
                <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[0.98] tracking-[-0.03em] text-[#f2efe9]">
                  Foundations in Motion
                </h2>
                <p className="max-w-xl font-sans text-sm sm:text-base leading-relaxed text-[#98938a]">
                  An authentic timeline of my undergraduate journey at{' '}
                  <span className="text-[#f2efe9]">{PROFILE.education.institution}</span>
                  —documenting Java &amp; web fundamentals, curiosity toward backend
                  and SQL, AI as a future interest, and editable milestone slots.
                </p>
              </div>

              <div className="lg:col-span-5">
                <SpotlightSurface className="rounded-sm border border-white/12 bg-[#0c0c12]/95 p-5 sm:p-7 space-y-4">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase">
                    <span>ACADEMIC ANCHOR</span>
                    <span>1ST YEAR</span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f2efe9]">
                    {PROFILE.education.degree}
                  </h3>
                  <p className="font-sans text-sm text-[#98938a]">
                    {PROFILE.education.institution}
                  </p>
                  <div className="border-t border-white/10 pt-4 flex flex-wrap gap-2">
                    <span className="rounded-full border border-white/12 px-3 py-1 font-mono text-[10px] text-[#f2efe9]/80">
                      {PROFILE.education.year}
                    </span>
                    <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-3 py-1 font-mono text-[10px] text-[#e9c49a]">
                      CSE Department
                    </span>
                  </div>
                </SpotlightSurface>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
              <span>{JOURNEY_MILESTONES.length} TIMELINE CHAPTERS</span>
              <span className="text-[#d4a373]">↓ SCROLL TIMELINE</span>
            </div>
          </div>
        </div>
      </SectionEntryHold>

      {/* Interactive Scroll-Drawn Timeline */}
      <div
        ref={timelineWrapRef}
        className="relative bg-[#060609] px-5 py-14 sm:px-8 sm:py-20 md:px-12 lg:px-16"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <RevealMask>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#d4a373] uppercase">
                CHRONOLOGY // STAGE {String(activeIndex + 1).padStart(2, '0')} OF{' '}
                {String(JOURNEY_MILESTONES.length).padStart(2, '0')}
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#f2efe9]">
                Academic &amp; Study Milestones
              </h3>
            </RevealMask>
          </div>

          <HairlineDraw className="mb-12 h-px w-full bg-white/10" />

          <div className="relative">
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

            <div className="space-y-10 sm:space-y-12">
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
                      className={`absolute left-4 top-6 z-10 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border transition-all duration-300 md:left-1/2 ${
                        isActive
                          ? 'scale-110 border-[#d4a373] bg-[#d4a373] text-[#060608] shadow-[0_0_20px_rgba(212,163,115,0.45)]'
                          : 'border-white/20 bg-[#0b0b10] text-[#98938a] hover:border-[#d4a373]/60'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>

                    {/* Animated Horizontal Branch Connector */}
                    <span
                      data-milestone-connector
                      aria-hidden="true"
                      className={`hidden md:block absolute top-10 h-px w-8 bg-[#d4a373]/45 ${
                        isLeft ? 'right-1/2 mr-4' : 'left-1/2 ml-4'
                      }`}
                    />

                    {/* Card positioned left or right on md+ */}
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
                        className={`rounded-sm border transition-all duration-300 ${
                          isActive
                            ? 'border-[#d4a373]/55 bg-[#101018]'
                            : 'border-white/10 bg-[#0b0b10]/90 hover:border-white/25'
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
      </div>

      {/* Exit Transition Stage */}
      <FragmentTransitionStage
        preTearVh={22}
        tearVh={90}
        preset={FRAGMENT_PRESETS.journeyToContact}
        zIndex={20}
        renderStage={renderJourneyExitPlate}
      />
    </section>
  )
}
