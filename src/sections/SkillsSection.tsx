import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Code2,
  Compass,
  Cpu,
  Globe,
  Wrench,
} from 'lucide-react'
import { FragmentTransitionStage } from '../components/FragmentTransitionStage'
import {
  HairlineDraw,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { SectionEntryHold } from '../components/SectionEntryHold'
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
  type SkillCategoryFilter,
} from '../data/portfolio'
import { FRAGMENT_PRESETS } from '../lib/fragments'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

interface OrbitNode {
  id: string
  label: string
  category: SkillCategory
  x: number
  y: number
}

const ORBIT_NODES: OrbitNode[] = [
  { id: 'java', label: 'Java', category: 'Programming', x: 50, y: 28 },
  { id: 'oop', label: 'OOP', category: 'Computer science', x: 72, y: 63 },
  { id: 'js-fundamentals', label: 'JavaScript', category: 'Programming', x: 28, y: 63 },
  { id: 'html', label: 'HTML', category: 'Web development', x: 22, y: 25 },
  { id: 'css', label: 'CSS', category: 'Web development', x: 78, y: 25 },
  { id: 'git', label: 'Git', category: 'Tools', x: 76, y: 76 },
  { id: 'github', label: 'GitHub', category: 'Tools', x: 24, y: 76 },
  { id: 'vscode', label: 'VS Code', category: 'Tools', x: 8, y: 49 },
  { id: 'sql-fundamentals', label: 'SQL / DBs', category: 'Currently exploring', x: 50, y: 92 },
  { id: 'backend-dev', label: 'Backend / APIs', category: 'Currently exploring', x: 91, y: 49 },
]

const CATEGORY_ORDER: SkillCategory[] = [
  'Programming',
  'Web development',
  'Computer science',
  'Tools',
  'Currently exploring',
]

const CATEGORY_ICONS: Record<SkillCategory, React.ComponentType<{ className?: string }>> = {
  Programming: Code2,
  'Web development': Globe,
  'Computer science': Cpu,
  Tools: Wrench,
  'Currently exploring': Compass,
}

export const SkillsSection: React.FC = () => {
  const navigate = useNavigate()
  const [activeFilter, setActiveFilter] = useState<SkillCategoryFilter>('All')
  const [selectedSkillId, setSelectedSkillId] = useState<string>('java')
  const matrixRef = useRef<HTMLDivElement>(null)
  const orbitRingRef = useRef<SVGGElement>(null)

  const reduced = prefersReducedMotion()

  const selectedSkill = useMemo(
    () => SKILLS.find((s) => s.id === selectedSkillId) ?? SKILLS[0],
    [selectedSkillId]
  )

  const groupedSkills = useMemo(() => {
    const categoriesToShow =
      activeFilter === 'All' ? CATEGORY_ORDER : [activeFilter]

    return categoriesToShow
      .map((category) => ({
        category,
        items: SKILLS.filter((s) => s.category === category),
      }))
      .filter((group) => group.items.length > 0)
  }, [activeFilter])

  // Rotate outer calibration ring gently on scroll
  useEffect(() => {
    if (reduced || !orbitRingRef.current) return
    const ctx = gsap.context(() => {
      gsap.to(orbitRingRef.current, {
        rotation: 120,
        transformOrigin: '50% 50%',
        ease: 'none',
        scrollTrigger: {
          trigger: '#skills',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      })
    })
    return () => ctx.revert()
  }, [reduced])

  // Staggered clip-path + blur-to-focus reveal on skill tiles
  useEffect(() => {
    const container = matrixRef.current
    if (!container || reduced) return

    const mobile = isMobileViewport()
    const cards = container.querySelectorAll('[data-skill-card]')
    if (!cards.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        {
          y: mobile ? 14 : 22,
          opacity: 0,
          ...(mobile ? {} : { filter: 'blur(4px)' }),
        },
        {
          y: 0,
          opacity: 1,
          ...(mobile ? {} : { filter: 'blur(0px)' }),
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.tight,
          ease: MOTION.ease.editorial,
          clearProps: 'filter,transform',
          scrollTrigger: {
            trigger: container,
            start: 'top 86%',
            once: true,
          },
        }
      )
    }, container)

    return () => ctx.revert()
  }, [activeFilter, reduced])

  const renderSkillsExitPlate = () => (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#07070a] editorial-grid-bg px-5 pb-10 pt-24 sm:px-8 md:px-12 lg:px-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 30% 60%, rgba(212, 163, 115, 0.09), transparent 52%), radial-gradient(circle at 75% 30%, rgba(111, 134, 149, 0.08), transparent 46%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span className="text-[#d4a373]">03 // LEARNING SYNTHESIS</span>
          <span>FOUNDATIONS BEFORE HYPE</span>
        </div>

        <div className="my-auto grid grid-cols-1 gap-8 lg:grid-cols-12 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] tracking-[0.22em] text-[#d4a373] uppercase mb-3">
              Honest Technical Snapshot
            </p>
            <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[0.98] tracking-[-0.03em] text-[#f2efe9]">
              Strong fundamentals first.
              <span className="block font-serif italic font-normal text-[#98938a] mt-2">
                Curiosity backed by daily practice.
              </span>
            </h3>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {[
              { label: 'Programming', value: 'Java • JS Fundamentals' },
              { label: 'Web & CS', value: 'HTML • CSS • OOP' },
              { label: 'Daily Tools', value: 'VS Code • Git • GitHub' },
              { label: 'Exploring', value: 'SQL • DBs • Backend • APIs' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-sm border border-white/10 bg-[#0d0d13]/90 p-3.5 sm:p-4"
              >
                <p className="font-mono text-[9px] tracking-[0.2em] text-[#d4a373] uppercase">
                  {item.label}
                </p>
                <p className="mt-1.5 font-sans text-xs sm:text-sm font-medium text-[#f2efe9]">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase">
          <span>CLICK ANY SKILL FOR STUDY NOTES</span>
          <span className="text-[#f2efe9]/75">NEXT: SELECTED WORKS</span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      id="skills"
      aria-label="Skills and learning stack"
      className={`relative ${reduced ? '' : '-mt-[190vh]'}`}
      style={{ zIndex: 40 }}
    >
      {/* Opening 100vh Interactive Orbital Constellation (pinned during About's tear) */}
      <SectionEntryHold anchorId="skills" overlapSelf={false} tearVh={90}>
        <div className="relative flex h-full w-full flex-col justify-between bg-[#060608] editorial-grid-bg px-5 pb-6 pt-22 sm:px-8 sm:pb-10 sm:pt-26 md:px-12 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 65% 48%, rgba(212, 163, 115, 0.08), transparent 50%)',
            }}
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 sm:pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
              <span className="text-[#d4a373]">03 // TECHNICAL PROFILE</span>
              <span>INTERACTIVE LEARNING CONSTELLATION</span>
            </div>

            <div className="my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-5 space-y-4 sm:space-y-5">
                <div>
                  <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-[#f2efe9]">
                    Learning Stack
                  </h2>
                  <p className="mt-2 font-sans text-xs sm:text-sm md:text-base leading-relaxed text-[#98938a]">
                    Hover any node to preview how topics connect, or open its dedicated
                    study guide for detailed notes and code walkthroughs.
                  </p>
                </div>

                {/* Live Inspector Card */}
                <SpotlightSurface className="rounded-sm border border-white/12 bg-[#0b0b10]/95 p-4 sm:p-5">
                  <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] uppercase">
                    <span className="text-[#d4a373]">{selectedSkill.code}</span>
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[#f2efe9]/80">
                      {selectedSkill.focusLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-xl sm:text-2xl font-semibold text-[#f2efe9]">
                    {selectedSkill.name}
                  </h3>
                  <p className="mt-1.5 hidden sm:block font-sans text-xs sm:text-sm leading-relaxed text-[#98938a]">
                    {selectedSkill.summary}
                  </p>
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSkill.connections.map((conn) => (
                        <span
                          key={conn}
                          className="rounded-sm border border-[#d4a373]/30 bg-[#d4a373]/10 px-2 py-0.5 font-mono text-[10px] text-[#e9c49a]"
                        >
                          ↔ {conn}
                        </span>
                      ))}
                    </div>

                    <Link
                      to={selectedSkill.route}
                      data-cursor-label="OPEN"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#f2efe9] px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373]"
                    >
                      <span>Open Guide</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </SpotlightSurface>
              </div>

              {/* Right: Interactive Constellation SVG + Nodes */}
              <div className="lg:col-span-7 flex justify-center">
                <div className="relative aspect-square w-full max-w-[240px] sm:max-w-[380px] lg:max-w-[450px]">
                  <svg
                    viewBox="0 0 100 100"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="20"
                      fill="none"
                      stroke="rgba(242,239,233,0.1)"
                      strokeWidth="0.25"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="33"
                      fill="none"
                      stroke="rgba(242,239,233,0.08)"
                      strokeWidth="0.25"
                      strokeDasharray="1.2 1.2"
                    />
                    <g ref={orbitRingRef}>
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        fill="none"
                        stroke="rgba(212,163,115,0.2)"
                        strokeWidth="0.3"
                        strokeDasharray="2 3"
                      />
                    </g>

                    {ORBIT_NODES.map((node) => {
                      const isSelected = node.id === selectedSkillId
                      return (
                        <line
                          key={`line-${node.id}`}
                          x1="50"
                          y1="50"
                          x2={node.x}
                          y2={node.y}
                          stroke={
                            isSelected
                              ? 'rgba(212, 163, 115, 0.78)'
                              : 'rgba(242, 239, 233, 0.08)'
                          }
                          strokeWidth={isSelected ? '0.45' : '0.2'}
                        />
                      )
                    })}
                  </svg>

                  <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4a373]/40 bg-[#0b0b10] px-3 py-1.5 text-center shadow-lg">
                    <span className="block font-mono text-[8px] tracking-[0.2em] text-[#d4a373]">
                      CORE
                    </span>
                    <span className="font-display text-[10px] sm:text-xs font-bold text-[#f2efe9]">
                      CSE
                    </span>
                  </div>

                  {ORBIT_NODES.map((node) => {
                    const isSelected = node.id === selectedSkillId
                    const matchedSkill = SKILLS.find((s) => s.id === node.id)
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          if (isSelected && matchedSkill) {
                            navigate(matchedSkill.route)
                          } else {
                            setSelectedSkillId(node.id)
                          }
                        }}
                        onMouseEnter={() => setSelectedSkillId(node.id)}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        data-cursor-label={isSelected ? 'OPEN' : 'INSPECT'}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 sm:px-3 sm:py-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.1em] transition-all duration-200 whitespace-nowrap ${
                          isSelected
                            ? 'z-20 scale-110 border-[#d4a373] bg-[#d4a373] text-[#060608] font-medium shadow-[0_0_24px_rgba(212,163,115,0.38)]'
                            : 'z-10 border-white/15 bg-[#0c0c12]/90 text-[#f2efe9]/85 hover:border-[#d4a373]/60 hover:text-[#f2efe9]'
                        }`}
                      >
                        {node.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
              <span>SCROLL FOR CATEGORIZED SKILL INDEX</span>
              <span className="text-[#d4a373]">↓ {SKILLS.length} STUDY GUIDES</span>
            </div>
          </div>
        </div>
      </SectionEntryHold>

      {/* Scrollable Categorized Technical Profile */}
      <div className="relative bg-[#060608] px-5 py-14 sm:px-8 sm:py-20 md:px-12 lg:px-16">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <RevealMask>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#d4a373] uppercase">
                STRUCTURED PROFILE
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#f2efe9]">
                Capabilities &amp; Study Index
              </h3>
            </RevealMask>

            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="flex flex-wrap gap-1.5 sm:gap-2"
            >
              {SKILL_CATEGORIES.map((category) => {
                const active = activeFilter === category
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(category)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-all ${
                      active
                        ? 'border-[#f2efe9] bg-[#f2efe9] text-[#060608] font-medium'
                        : 'border-white/12 bg-white/[0.02] text-[#98938a] hover:border-white/30 hover:text-[#f2efe9]'
                    }`}
                  >
                    {category}
                  </button>
                )
              })}
            </div>
          </div>

          <HairlineDraw className="mb-10 h-px w-full bg-white/10" />

          {/* Category-Grouped Compact Cards */}
          <div ref={matrixRef} className="space-y-10">
            {groupedSkills.map((group, groupIdx) => {
              const CategoryIcon = CATEGORY_ICONS[group.category]
              return (
                <div key={group.category} className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] tracking-[0.2em] text-[#d4a373]">
                        0{groupIdx + 1}
                      </span>
                      <CategoryIcon className="h-3.5 w-3.5 text-[#98938a]" />
                      <h4 className="font-display text-lg sm:text-xl font-semibold text-[#f2efe9]">
                        {group.category}
                      </h4>
                    </div>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-[#5d5a54] uppercase">
                      {group.items.length} {group.items.length === 1 ? 'Topic' : 'Topics'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {group.items.map((skill) => {
                      const isHighlighted = skill.id === selectedSkillId
                      return (
                        <SpotlightSurface
                          key={skill.id}
                          className={`group rounded-sm border transition-all duration-300 hover:-translate-y-0.5 ${
                            isHighlighted
                              ? 'border-[#d4a373]/55 bg-[#0e0e15]'
                              : 'border-white/10 bg-[#0a0a0f] hover:border-[#d4a373]/45'
                          }`}
                        >
                          <Link
                            to={skill.route}
                            data-skill-card
                            data-cursor-label="STUDY"
                            onMouseEnter={() => setSelectedSkillId(skill.id)}
                            onFocus={() => setSelectedSkillId(skill.id)}
                            className="flex h-full flex-col justify-between p-4 sm:p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                          >
                            <div>
                              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                                <span className="text-[#d4a373]">{skill.code}</span>
                                <span className="text-[#6e6b65]">{skill.focusLabel}</span>
                              </div>

                              <div className="mt-3 flex items-start justify-between gap-2">
                                <h5 className="font-display text-lg font-semibold text-[#f2efe9] group-hover:text-[#e9c49a] transition-colors">
                                  {skill.name}
                                </h5>
                                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#6e6b65] transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#d4a373]" />
                              </div>

                              <p className="mt-2 font-sans text-xs sm:text-[13px] leading-relaxed text-[#98938a]">
                                {skill.summary}
                              </p>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-white/8 pt-3">
                              <div className="flex flex-wrap gap-1.5">
                                {skill.connections.slice(0, 2).map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-sm bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-[#98938a]"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <span className="font-mono text-[10px] tracking-[0.12em] text-[#f2efe9]/70 uppercase group-hover:text-[#d4a373] transition-colors">
                                Open Guide →
                              </span>
                            </div>
                          </Link>
                        </SpotlightSurface>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Exit Transition Runway */}
      <FragmentTransitionStage
        preTearVh={20}
        tearVh={90}
        preset={FRAGMENT_PRESETS.skillsToProjects}
        zIndex={40}
        renderStage={renderSkillsExitPlate}
      />
    </section>
  )
}
