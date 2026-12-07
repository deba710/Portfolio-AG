import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Braces,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Layers,
  LayoutGrid,
  Server,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react'
import {
  HairlineDraw,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
  type SkillCategoryFilter,
  type SkillItem,
} from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { ANIMATION_TIMINGS } from '../lib/motion'

const CATEGORY_DISPLAY_LABEL: Record<SkillCategoryFilter, string> = {
  All: 'All Disciplines',
  Programming: 'Programming Languages',
  'Web development': 'Frontend Development',
  'Computer science': 'CS & Logic',
  Tools: 'Developer Tools',
  'Currently exploring': 'Databases & Backend',
}

const CATEGORY_META: Record<
  SkillCategory,
  {
    label: string
    Icon: React.ComponentType<{ className?: string }>
  }
> = {
  Programming: { label: 'Programming Languages', Icon: Code2 },
  'Web development': { label: 'Frontend Development', Icon: Globe },
  'Computer science': { label: 'CS Foundations', Icon: Cpu },
  Tools: { label: 'Developer Tools', Icon: Wrench },
  'Currently exploring': { label: 'Currently Exploring', Icon: Compass },
}

const SKILL_ICON_BY_ID: Record<string, React.ComponentType<{ className?: string }>> = {
  java: Code2,
  'js-fundamentals': Braces,
  html: Globe,
  css: LayoutGrid,
  oop: Layers,
  'prog-fundamentals': Terminal,
  vscode: Terminal,
  git: GitBranch,
  github: Code2,
  'sql-fundamentals': Database,
  'database-concepts': Layers,
  'backend-dev': Server,
  'api-fundamentals': Sparkles,
}

/**
 * Maps each skill to another skill ID for instant Bento cross-highlighting
 * when hovering/selecting a card or tapping connection pills.
 */
const RELATED_ID_MAP: Record<string, string[]> = {
  java: ['oop', 'prog-fundamentals'],
  'js-fundamentals': ['html', 'css', 'api-fundamentals'],
  html: ['css', 'js-fundamentals'],
  css: ['html', 'js-fundamentals'],
  oop: ['java', 'prog-fundamentals'],
  'prog-fundamentals': ['java', 'oop'],
  vscode: ['git', 'java'],
  git: ['github', 'vscode'],
  github: ['git', 'vscode'],
  'sql-fundamentals': ['database-concepts', 'backend-dev'],
  'database-concepts': ['sql-fundamentals', 'backend-dev'],
  'backend-dev': ['api-fundamentals', 'database-concepts'],
  'api-fundamentals': ['backend-dev', 'js-fundamentals'],
}

/**
 * Curated bento display order for "All Disciplines" so every desktop (12-col)
 * and tablet (6-col) row packs without gaps or awkward orphans.
 */
const BENTO_ORDER_ALL = [
  'java',
  'oop',
  'prog-fundamentals',
  'js-fundamentals',
  'html',
  'css',
  'vscode',
  'git',
  'github',
  'sql-fundamentals',
  'database-concepts',
  'api-fundamentals',
  'backend-dev',
]

const BENTO_SPAN_ALL: Record<string, string> = {
  java: 'md:col-span-6 lg:col-span-6 lg:row-span-2',
  oop: 'md:col-span-3 lg:col-span-3',
  'prog-fundamentals': 'md:col-span-3 lg:col-span-3',
  'js-fundamentals': 'md:col-span-6 lg:col-span-6',
  html: 'md:col-span-3 lg:col-span-5',
  css: 'md:col-span-3 lg:col-span-4',
  vscode: 'md:col-span-3 lg:col-span-3',
  git: 'md:col-span-3 lg:col-span-3',
  github: 'md:col-span-3 lg:col-span-3',
  'sql-fundamentals': 'md:col-span-3 lg:col-span-6',
  'database-concepts': 'md:col-span-3 lg:col-span-4',
  'api-fundamentals': 'md:col-span-3 lg:col-span-3',
  'backend-dev': 'md:col-span-6 lg:col-span-5',
}

function getBentoSpanClass(skillId: string, isAllFilter: boolean, count: number): string {
  if (isAllFilter) {
    return BENTO_SPAN_ALL[skillId] ?? 'md:col-span-3 lg:col-span-4'
  }
  if (count === 2) return 'md:col-span-3 lg:col-span-6'
  if (count === 3) return 'md:col-span-2 lg:col-span-4'
  return 'md:col-span-3 lg:col-span-6'
}

const FEATURED_VISUAL_IDS = new Set([
  'java',
  'js-fundamentals',
  'sql-fundamentals',
  'backend-dev',
])

const BentoVisualDetail: React.FC<{ skill: SkillItem }> = ({ skill }) => {
  switch (skill.id) {
    case 'java':
      return (
        <div className="mt-5 rounded-lg border border-white/10 bg-[#07070b] p-4 font-mono text-[11px] leading-relaxed">
          <div className="mb-2.5 flex items-center justify-between border-b border-white/8 pb-2 text-[10px] tracking-[0.16em] text-[#98938a] uppercase">
            <span className="text-[#d4a373]">StudentFoundations.java</span>
            <span>CORE FOCUS</span>
          </div>
          <p className="text-[#98938a]">
            <span className="text-[#d4a373]">public class</span>{' '}
            <span className="text-[#f2efe9]">StudentFoundations</span> {'{'}
          </p>
          <p className="pl-4 text-[#98938a]">
            <span className="text-[#6f8695]">String</span> language ={' '}
            <span className="text-emerald-300/90">&quot;Java&quot;</span>;
          </p>
          <p className="pl-4 text-[#98938a]">
            <span className="text-[#6f8695]">String[]</span> pillars = {'{'}
            <span className="text-[#e9c49a]">&quot;Classes&quot;</span>,{' '}
            <span className="text-[#e9c49a]">&quot;OOP&quot;</span>,{' '}
            <span className="text-[#e9c49a]">&quot;Logic&quot;</span>
            {'}'};
          </p>
          <p className="text-[#98938a]">{'}'}</p>
        </div>
      )

    case 'js-fundamentals':
      return (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#07070b] px-3.5 py-2.5 font-mono text-[10.5px] text-[#98938a]">
          <span>
            <span className="text-[#d4a373]">document</span>.querySelector(
            <span className="text-[#e9c49a]">&apos;.interactive&apos;</span>)
          </span>
          <span className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[9px] text-[#f2efe9]/80 uppercase">
            DOM + Events
          </span>
        </div>
      )

    case 'sql-fundamentals':
      return (
        <div className="mt-4 rounded-lg border border-white/10 bg-[#07070b] p-3 font-mono text-[10.5px]">
          <div className="flex items-center justify-between text-[#98938a]">
            <span>
              <span className="text-[#d4a373]">SELECT</span> topic, stage{' '}
              <span className="text-[#d4a373]">FROM</span> roadmap{' '}
              <span className="text-[#d4a373]">WHERE</span> year = 1;
            </span>
          </div>
          <div className="mt-2 grid grid-cols-3 border-t border-white/8 pt-2 text-[9.5px] text-[#98938a]">
            <span className="text-[#f2efe9]/85">queries</span>
            <span>tables</span>
            <span className="text-right text-[#d4a373]">exploring</span>
          </div>
        </div>
      )

    case 'backend-dev':
      return (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-white/10 bg-[#07070b] px-3.5 py-2.5 font-mono text-[10px] tracking-[0.08em] text-[#98938a]">
          <span className="text-[#f2efe9]">Client</span>
          <span className="text-[#d4a373]">→</span>
          <span>Validation</span>
          <span className="text-[#d4a373]">→</span>
          <span className="text-[#f2efe9]">Server</span>
          <span className="text-[#d4a373]">→</span>
          <span className="text-emerald-300/85">200 JSON</span>
        </div>
      )

    default:
      return null
  }
}

export const SkillsSection: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<SkillCategoryFilter>('All')
  const [selectedSkillId, setSelectedSkillId] = useState<string>('java')
  const [hoveredSkillId, setHoveredSkillId] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const hasMountedFilterRef = useRef(false)
  const reduced = prefersReducedMotion()

  const activeFocusId = hoveredSkillId ?? selectedSkillId

  const focusedSkill = useMemo(
    () => SKILLS.find((s) => s.id === activeFocusId) ?? SKILLS[0],
    [activeFocusId]
  )

  const relatedIds = useMemo(
    () => new Set(RELATED_ID_MAP[focusedSkill.id] ?? []),
    [focusedSkill.id]
  )

  const visibleSkills = useMemo(() => {
    if (activeFilter === 'All') {
      return [...SKILLS].sort(
        (a, b) => BENTO_ORDER_ALL.indexOf(a.id) - BENTO_ORDER_ALL.indexOf(b.id)
      )
    }
    return SKILLS.filter((skill) => skill.category === activeFilter)
  }, [activeFilter])

  const handleFilterChange = (category: SkillCategoryFilter) => {
    setActiveFilter(category)
    const firstInCategory =
      category === 'All'
        ? SKILLS[0]
        : SKILLS.find((s) => s.category === category)
    if (firstInCategory) {
      setSelectedSkillId(firstInCategory.id)
      setHoveredSkillId(null)
    }
  }

  // Sequenced scroll-triggered entrance when Skills reaches ~20% viewport visibility
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const mobile = isMobileViewport()
    const headings = section.querySelectorAll<HTMLElement>('[data-skills-heading]')
    const controls = section.querySelector<HTMLElement>('[data-skills-controls]')
    const inspector = section.querySelector<HTMLElement>('[data-skills-inspector]')
    const cells = section.querySelectorAll<HTMLElement>('[data-bento-cell]')
    const allTargets = [
      ...Array.from(headings),
      controls,
      inspector,
      ...Array.from(cells),
    ].filter(Boolean) as HTMLElement[]

    if (!allTargets.length) return

    if (reduced) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          allTargets,
          { opacity: 0 },
          {
            opacity: 1,
            duration: ANIMATION_TIMINGS.skills.reducedFadeDuration,
            ease: 'power2.out',
            clearProps: 'opacity,willChange',
            scrollTrigger: {
              trigger: section,
              start: ANIMATION_TIMINGS.skills.triggerStart,
              once: true,
            },
          }
        )
      }, section)
      return () => ctx.revert()
    }

    const dist = mobile
      ? ANIMATION_TIMINGS.skills.distanceMobile
      : ANIMATION_TIMINGS.skills.distanceDesktop

    const ctx = gsap.context(() => {
      gsap.set(allTargets, { willChange: 'transform, opacity' })

      const tl = gsap.timeline({
        defaults: { ease: ANIMATION_TIMINGS.skills.ease },
        scrollTrigger: {
          trigger: section,
          start: ANIMATION_TIMINGS.skills.triggerStart,
          once: true,
        },
        onComplete: () => {
          gsap.set(allTargets, { clearProps: 'transform,opacity,willChange' })
        },
      })

      if (headings.length) {
        tl.fromTo(
          headings,
          { opacity: 0, y: dist },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.skills.headingDuration,
            stagger: 0.08,
          },
          0
        )
      }

      if (controls || inspector) {
        const midTargets = [controls, inspector].filter(Boolean) as HTMLElement[]
        tl.fromTo(
          midTargets,
          { opacity: 0, y: dist * 0.8 },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.skills.cardDuration,
            stagger: 0.08,
          },
          0.16
        )
      }

      if (cells.length) {
        tl.fromTo(
          cells,
          {
            opacity: 0,
            y: dist,
            scale: ANIMATION_TIMINGS.skills.initialScale,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: ANIMATION_TIMINGS.skills.cardDuration,
            stagger: ANIMATION_TIMINGS.skills.cardStagger,
          },
          0.2
        )
      }
    }, section)

    return () => ctx.revert()
  }, [reduced])

  // Immediate smooth card stagger when filtering categories after initial mount
  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true
      return
    }
    const grid = gridRef.current
    if (!grid || reduced) return

    const cells = grid.querySelectorAll<HTMLElement>('[data-bento-cell]')
    if (!cells.length) return

    const dist = isMobileViewport()
      ? ANIMATION_TIMINGS.skills.distanceMobile
      : 14

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cells,
        {
          y: dist,
          opacity: 0,
          scale: ANIMATION_TIMINGS.skills.initialScale,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.42,
          stagger: 0.04,
          ease: ANIMATION_TIMINGS.skills.ease,
          clearProps: 'transform,opacity,willChange',
        }
      )
    }, grid)

    return () => ctx.revert()
  }, [activeFilter, reduced])

  const isAllFilter = activeFilter === 'All'

  return (
    <section
      ref={sectionRef}
      id="skills"
      aria-label="Skills and technical foundations"
      className="relative border-t border-white/8 bg-[#060608] editorial-grid-bg px-5 py-24 sm:px-8 sm:py-28 md:px-12 lg:px-16 xl:px-24"
    >
      {/* Subtle quiet radial accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 72% 18%, rgba(212, 163, 115, 0.065), transparent 46%), radial-gradient(circle at 18% 78%, rgba(111, 134, 149, 0.055), transparent 44%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Metadata Header */}
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p
              data-skills-heading
              className="mb-3 font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-[#d4a373] uppercase"
            >
              03 // TECHNICAL SHOWCASE
            </p>

            <h2
              data-skills-heading
              className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.02] tracking-[-0.03em] text-[#f2efe9]"
            >
              Foundations &amp; Active Stack
            </h2>
          </div>

          <div data-skills-heading className="max-w-md">
            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#98938a]">
              An honest architectural map of what I am actively practising and exploring in my
              first year. Inspect how topics connect below, or open any card for dedicated study
              notes and examples.
            </p>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div data-skills-controls className="mb-6 flex flex-wrap items-center justify-between gap-4">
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
                  onClick={() => handleFilterChange(category)}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                    active
                      ? 'border-[#f2efe9] bg-[#f2efe9] text-[#060608] font-medium'
                      : 'border-white/12 bg-white/[0.02] text-[#98938a] hover:border-[#d4a373]/45 hover:text-[#f2efe9]'
                  }`}
                >
                  {CATEGORY_DISPLAY_LABEL[category]}
                </button>
              )
            })}
          </div>

          <span className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
            {visibleSkills.length} Topics • Click Card For Study Guide
          </span>
        </div>

        <HairlineDraw className="mb-8 h-px w-full bg-white/10" />

        {/* Interactive Focus & Connection Explorer (hover-independent, works on desktop & mobile) */}
        <div data-skills-inspector className="mb-8">
          <SpotlightSurface tilt maxTilt={1.5} className="rounded-xl border border-white/12 bg-[#0a0a0f]/95 p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase">
                <span className="text-[#d4a373]">ACTIVE INSPECTOR // {focusedSkill.code}</span>
                <span className="text-white/20">•</span>
                <span className="rounded-full border border-[#d4a373]/30 bg-[#d4a373]/10 px-2.5 py-0.5 text-[#e9c49a]">
                  {focusedSkill.focusLabel}
                </span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#f2efe9]">
                {focusedSkill.name}
              </h3>
              <p className="font-sans text-xs sm:text-sm leading-relaxed text-[#98938a]">
                {focusedSkill.summary}
              </p>
            </div>

            <div className="flex flex-col items-start gap-3 lg:items-end">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10px] tracking-[0.16em] text-[#98938a] uppercase">
                  Connected:
                </span>
                {(RELATED_ID_MAP[focusedSkill.id] ?? []).map((relId) => {
                  const target = SKILLS.find((s) => s.id === relId)
                  if (!target) return null
                  return (
                    <button
                      key={relId}
                      type="button"
                      onClick={() => {
                        setSelectedSkillId(relId)
                        setHoveredSkillId(null)
                        if (
                          activeFilter !== 'All' &&
                          target.category !== activeFilter
                        ) {
                          setActiveFilter('All')
                        }
                      }}
                      className="rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.1em] text-[#f2efe9]/85 transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                    >
                      ↔ {target.name}
                    </button>
                  )
                })}
              </div>

              <Link
                to={focusedSkill.route}
                data-cursor-label="STUDY"
                className="group inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-4 py-2 font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <span>Open {focusedSkill.name} Guide</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
              </Link>
            </div>
          </div>
          </SpotlightSurface>
        </div>

        {/* Dimensional Asymmetric 3D Bento Grid */}
        <div
          ref={gridRef}
          onMouseLeave={() => setHoveredSkillId(null)}
          className="grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12"
        >
          {visibleSkills.map((skill) => {
            const Icon = SKILL_ICON_BY_ID[skill.id] ?? Code2
            const categoryInfo = CATEGORY_META[skill.category]
            const isSelected = skill.id === focusedSkill.id
            const isRelated = relatedIds.has(skill.id)
            const isFeatured =
              isAllFilter && FEATURED_VISUAL_IDS.has(skill.id)
            const spanClass = getBentoSpanClass(
              skill.id,
              isAllFilter,
              visibleSkills.length
            )

            return (
              <div
                key={skill.id}
                data-bento-cell
                className={spanClass}
              >
                <SpotlightSurface
                  as="article"
                  tilt
                  maxTilt={3.2}
                  className={`group h-full rounded-xl border transition-[border-color,background-color,box-shadow] duration-300 ease-[var(--ease-editorial)] ${
                    isSelected
                      ? 'border-[#d4a373]/60 bg-[#0f0f16] shadow-[0_22px_52px_rgba(0,0,0,0.52)]'
                      : isRelated
                        ? 'border-[#d4a373]/30 bg-[#0c0c12]'
                        : 'border-white/10 bg-[#0a0a0f] hover:border-[#d4a373]/45 hover:shadow-[0_18px_40px_rgba(0,0,0,0.45)]'
                  }`}
                >
                {/* Top-right focus toggle so desktop & touch users can inspect connections */}
                <button
                  type="button"
                  onClick={() => setSelectedSkillId(skill.id)}
                  aria-label={`Highlight ${skill.name} connections`}
                  aria-pressed={isSelected}
                  className={`absolute right-4 top-4 sm:right-5 sm:top-5 z-20 rounded-full border px-2.5 py-1 font-mono text-[9px] tracking-[0.14em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${
                    isSelected
                      ? 'border-[#d4a373]/60 bg-[#d4a373]/15 text-[#e9c49a]'
                      : isRelated
                        ? 'border-[#d4a373]/35 bg-[#d4a373]/8 text-[#d4a373]'
                        : 'border-white/12 bg-white/[0.03] text-[#98938a] hover:border-white/30 hover:text-[#f2efe9]'
                  }`}
                >
                  {isSelected ? 'Focused' : isRelated ? 'Connected' : skill.focusLabel}
                </button>

                <Link
                  to={skill.route}
                  data-bento-card
                  data-cursor-label="STUDY"
                  onMouseEnter={() => setHoveredSkillId(skill.id)}
                  onFocus={() => setSelectedSkillId(skill.id)}
                  className="flex h-full flex-col justify-between p-5 sm:p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  <div>
                    {/* Card Header */}
                    <div className="flex items-center gap-2.5 pr-24">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-300 ${
                          isSelected
                            ? 'border-[#d4a373]/50 bg-[#d4a373]/12 text-[#d4a373]'
                            : 'border-white/12 bg-white/[0.03] text-[#f2efe9]/85 group-hover:border-[#d4a373]/40 group-hover:text-[#d4a373]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#d4a373] uppercase">
                          {skill.code}
                        </p>
                        <p className="truncate font-mono text-[9.5px] tracking-[0.12em] text-[#98938a] uppercase">
                          {categoryInfo.label}
                        </p>
                      </div>
                    </div>

                    {/* Title */}
                    <h3
                      className={`mt-4 font-display font-semibold tracking-tight text-[#f2efe9] transition-colors group-hover:text-[#e9c49a] ${
                        skill.id === 'java' && isAllFilter
                          ? 'text-2xl sm:text-3xl'
                          : isFeatured
                            ? 'text-xl sm:text-2xl'
                            : 'text-lg sm:text-xl'
                      }`}
                    >
                      {skill.name}
                    </h3>

                    {/* Summary */}
                    <p
                      className={`mt-2 font-sans leading-relaxed text-[#98938a] ${
                        skill.id === 'java' && isAllFilter
                          ? 'text-sm sm:text-[15px] max-w-lg'
                          : 'text-xs sm:text-[13.5px]'
                      }`}
                    >
                      {skill.summary}
                    </p>

                    {/* Architectural visual snippet for featured bento blocks */}
                    {isFeatured && <BentoVisualDetail skill={skill} />}
                  </div>

                  {/* Card Footer */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      {skill.connections.slice(0, 2).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9.5px] text-[#98938a]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <span className="inline-flex items-center gap-1 font-mono text-[10px] tracking-[0.14em] text-[#f2efe9]/75 uppercase transition-colors group-hover:text-[#d4a373]">
                      <span>Open Guide</span>
                      <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
                    </span>
                  </div>
                </Link>
              </SpotlightSurface>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
