import React, { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  Flame,
  Search,
  Terminal,
} from 'lucide-react'
import { useCommandDeck } from '../components/commandDeck/useCommandDeck'
import { MagneticButton } from '../components/MagneticButton'
import {
  getLearningNeighbors,
  LEARNING_GUIDE_BY_SLUG,
  LEARNING_GUIDES,
} from '../data/learning'
import type {
  LearningCodeExample,
  TopicProgressStatus,
} from '../data/learning/types'
import { PROFILE } from '../data/portfolio'
import { gsap, prefersReducedMotion } from '../lib/gsap'

const STATUS_META: Record<
  TopicProgressStatus,
  {
    label: string
    pillClass: string
    dotClass: string
    Icon: React.ComponentType<{ className?: string }>
  }
> = {
  learned: {
    label: 'What I Have Learned',
    pillClass: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200',
    dotClass: 'bg-emerald-400',
    Icon: CheckCircle2,
  },
  practising: {
    label: 'Currently Practising',
    pillClass: 'border-[#d4a373]/45 bg-[#d4a373]/12 text-[#e9c49a]',
    dotClass: 'bg-[#d4a373]',
    Icon: Flame,
  },
  next: {
    label: 'What I Will Learn Next',
    pillClass: 'border-[#6f8695]/45 bg-[#6f8695]/12 text-[#b6cad6]',
    dotClass: 'bg-[#6f8695]',
    Icon: Compass,
  },
}

const CodeExampleBlock: React.FC<{ example: LearningCodeExample }> = ({ example }) => {
  const [copied, setCopied] = useState(false)
  const lines = example.code.split('\n')

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(example.code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="mt-5 overflow-hidden rounded-sm border border-white/12 bg-[#08080c]">
      {/* Code Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0d0d13] px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#d4a373] uppercase">
            {example.language}
          </span>
          <span className="text-white/20">•</span>
          <span className="font-mono text-xs text-[#f2efe9]">{example.filename}</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-sans text-xs text-[#98938a]">
            {example.title}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.12em] text-[#f2efe9] uppercase hover:border-[#d4a373]/60 hover:text-[#d4a373] transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-[#d4a373]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Numbered Code Body */}
      <div className="overflow-x-auto px-4 py-4 font-mono text-xs sm:text-[13px] leading-relaxed">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((lineText, idx) => (
              <tr key={`${example.filename}-line-${idx + 1}`} className="hover:bg-white/[0.02]">
                <td className="w-9 select-none pr-4 text-right text-[11px] text-[#5d5a54] align-top tabular-nums">
                  {idx + 1}
                </td>
                <td className="whitespace-pre text-[#f2efe9]/95">{lineText || ' '}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Line-by-Line Explanation */}
      <div className="border-t border-white/10 bg-[#0a0a10] px-4 py-4 sm:px-5">
        <p className="font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase mb-2.5">
          Line-by-Line Explanation
        </p>
        <ul className="space-y-2">
          {example.lineByLine.map((item) => (
            <li
              key={`${example.filename}-${item.lines}`}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-xs leading-relaxed"
            >
              <span className="shrink-0 font-mono text-[11px] text-[#e9c49a] sm:w-24">
                {item.lines}
              </span>
              <span className="font-sans text-[#98938a]">{item.note}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Expected Output */}
      <div className="border-t border-white/10 bg-[#050508] px-4 py-3.5 sm:px-5">
        <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-emerald-300/90 uppercase">
          <Terminal className="h-3.5 w-3.5" />
          <span>Expected Output</span>
        </div>
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#f2efe9]/90 whitespace-pre-wrap">
          {example.expectedOutput}
        </pre>
      </div>
    </div>
  )
}

export const LearningPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { isOpen: isDeckOpen, openDeck, shortcutLabel } = useCommandDeck()
  const guide = LEARNING_GUIDE_BY_SLUG[slug]
  const [selectedSectionId, setSelectedSectionId] = useState<string>('')

  const activeSectionId =
    guide && guide.sections.some((s) => s.id === selectedSectionId)
      ? selectedSectionId
      : guide?.sections[0]?.id || ''

  const reduced = prefersReducedMotion()

  // Scroll to top and sync document title when route changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    if (!guide) return
    const previousTitle = document.title
    document.title = `${guide.title} — Study Guide | ${PROFILE.firstName} ${PROFILE.lastName}`
    return () => {
      document.title = previousTitle
    }
  }, [guide, slug])

  // Subtle entrance reveal respecting reduced motion
  useEffect(() => {
    if (!guide || reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-learn-enter]',
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.06,
          ease: 'power3.out',
        }
      )
    })
    return () => ctx.revert()
  }, [guide, reduced, slug])

  // Track active section in TOC as user scrolls
  useEffect(() => {
    if (!guide) return

    const onScroll = () => {
      const offset = 150
      let current = guide.sections[0]?.id || ''
      for (const sec of guide.sections) {
        const el = document.getElementById(sec.id)
        if (!el) continue
        if (el.getBoundingClientRect().top <= offset) {
          current = sec.id
        }
      }
      setSelectedSectionId((prev) => (prev === current ? prev : current))
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [guide])

  if (!guide) {
    return <Navigate to="/" replace />
  }

  const { prev, next } = getLearningNeighbors(guide.slug)

  const handleBackToSkills = () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    navigate('/', { state: { scrollTo: 'skills' } })
  }

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId)
    if (!el) return
    const y = el.getBoundingClientRect().top + window.scrollY - 96
    window.scrollTo({
      top: Math.max(0, y),
      behavior: reduced ? 'auto' : 'smooth',
    })
    setSelectedSectionId(sectionId)
  }

  return (
    <div className="relative min-h-screen bg-[#060608] editorial-grid-bg text-[#f2efe9]">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 18%, rgba(212, 163, 115, 0.075), transparent 46%), radial-gradient(circle at 82% 72%, rgba(111, 134, 149, 0.06), transparent 48%)',
        }}
      />

      {/* Sticky Learning Top Bar */}
      <header className="sticky top-0 z-[400] border-b border-white/10 bg-[#060608]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-3.5 sm:px-8 md:px-12">
          <MagneticButton
            onClick={handleBackToSkills}
            cursorLabel="SKILLS"
            className="rounded-full border border-white/15 bg-white/[0.03] px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-[#f2efe9] uppercase hover:border-[#d4a373] hover:text-[#d4a373]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Skills</span>
          </MagneticButton>

          <div className="hidden md:flex items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
            <span className="text-[#d4a373]">{guide.code}</span>
            <span>//</span>
            <span className="text-[#f2efe9]">{guide.title}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-[#e9c49a] uppercase">
              {guide.focusLabel}
            </span>
            <button
              type="button"
              onClick={(e) => openDeck(e.currentTarget)}
              aria-label={`Open Command Deck (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isDeckOpen}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f2efe9] transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Search className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
              <span className="hidden sm:inline uppercase">Command</span>
              <kbd className="hidden md:inline rounded border border-white/15 bg-[#060608] px-1.5 py-0.5 text-[9px] text-[#98938a]">
                {shortcutLabel}
              </kbd>
            </button>
          </div>
        </div>
      </header>

      {/* Main Article Shell */}
      <main className="relative z-10 mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-8 sm:pt-14 md:px-12">
        {/* Hero Intro & Honest Progress Overview */}
        <section className="border-b border-white/10 pb-10 sm:pb-14">
          <div
            data-learn-enter
            className="flex flex-wrap items-center gap-3 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase"
          >
            <span className="text-[#d4a373]">STUDY LOG // {guide.code}</span>
            <span className="text-white/25">•</span>
            <span className="text-[#98938a]">{guide.category}</span>
            <span className="text-white/25">•</span>
            <span className="text-[#98938a]">/learn/{guide.slug}</span>
          </div>

          <h1
            data-learn-enter
            className="mt-4 font-display font-extrabold tracking-[-0.035em] text-[#f2efe9] break-words"
            style={{ fontSize: 'clamp(1.75rem, 5vw, 4.5rem)', lineHeight: 0.98 }}
          >
            {guide.title}
          </h1>
          <p
            data-learn-enter
            className="mt-2 font-serif italic text-xl sm:text-2xl text-[#d4a373]"
          >
            {guide.subtitle}
          </p>

          <p
            data-learn-enter
            className="mt-5 max-w-3xl font-sans text-sm sm:text-base leading-relaxed text-[#98938a]"
          >
            {guide.intro}
          </p>

          {/* 3-Column Honest Progress Matrix */}
          <div
            data-learn-enter
            className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-3"
          >
            <div className="rounded-sm border border-emerald-400/25 bg-[#0b0e0d]/90 p-5">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-emerald-300 uppercase">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>What I Have Learned</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed text-[#f2efe9]/85">
                {guide.whatIHaveLearned.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-[#d4a373]/35 bg-[#100d0a]/90 p-5">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#d4a373] uppercase">
                <Flame className="h-3.5 w-3.5" />
                <span>Currently Practising</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed text-[#f2efe9]/85">
                {guide.currentlyPractising.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d4a373]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-sm border border-[#6f8695]/35 bg-[#0b0d10]/90 p-5">
              <div className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-[#9eb5c4] uppercase">
                <Compass className="h-3.5 w-3.5" />
                <span>What I Will Learn Next</span>
              </div>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm leading-relaxed text-[#f2efe9]/85">
                {guide.whatIWillLearnNext.map((point) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#6f8695]" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Mobile Quick-Jump Table of Contents */}
        <div className="mt-6 lg:hidden">
          <p className="font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase mb-2.5">
            Table of Contents
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {guide.sections.map((sec) => {
              const active = activeSectionId === sec.id
              return (
                <button
                  key={`mobile-toc-${sec.id}`}
                  type="button"
                  onClick={() => jumpToSection(sec.id)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.12em] transition-colors ${
                    active
                      ? 'border-[#d4a373] bg-[#d4a373]/15 text-[#f2efe9]'
                      : 'border-white/12 bg-white/[0.02] text-[#98938a]'
                  }`}
                >
                  {sec.index}. {sec.title}
                </button>
              )
            })}
          </div>
        </div>

        {/* 2-Column Content: Sticky TOC + Detailed Modules */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Table of Contents */}
          <aside className="hidden lg:block lg:col-span-4">
            <div className="sticky top-24 space-y-6 rounded-sm border border-white/10 bg-[#0b0b10]/90 p-5">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-[#d4a373] uppercase">
                  TABLE OF CONTENTS
                </p>
                <p className="mt-1 font-sans text-xs text-[#98938a]">
                  {guide.sections.length} study sections • Jump to topic
                </p>
              </div>

              <nav aria-label="Topic table of contents" className="space-y-1.5">
                {guide.sections.map((sec) => {
                  const active = activeSectionId === sec.id
                  const meta = STATUS_META[sec.status]
                  return (
                    <button
                      key={`toc-${sec.id}`}
                      type="button"
                      onClick={() => jumpToSection(sec.id)}
                      className={`group flex w-full items-center justify-between gap-2 rounded-sm px-3 py-2 text-left transition-colors ${
                        active
                          ? 'bg-white/[0.07] text-[#f2efe9]'
                          : 'text-[#98938a] hover:bg-white/[0.03] hover:text-[#f2efe9]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-[10px] text-[#d4a373] shrink-0">
                          {sec.index}
                        </span>
                        <span className="truncate font-sans text-xs font-medium">
                          {sec.title}
                        </span>
                      </span>
                      <span
                        title={meta.label}
                        className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
                      />
                    </button>
                  )
                })}
              </nav>

              {/* Quick Topic Switcher */}
              <div className="border-t border-white/10 pt-4">
                <p className="font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase mb-2.5">
                  All Learning Pages
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {LEARNING_GUIDES.map((item) => {
                    const isCurrent = item.slug === guide.slug
                    return (
                      <Link
                        key={`switch-${item.slug}`}
                        to={`/learn/${item.slug}`}
                        className={`rounded-sm border px-2 py-1 font-mono text-[10px] transition-colors ${
                          isCurrent
                            ? 'border-[#d4a373] bg-[#d4a373] text-[#060608] font-medium'
                            : 'border-white/10 bg-white/[0.02] text-[#98938a] hover:border-white/25 hover:text-[#f2efe9]'
                        }`}
                      >
                        {item.slug}
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* Right: Structured Sections */}
          <div className="lg:col-span-8 space-y-10">
            {guide.sections.map((section) => {
              const statusMeta = STATUS_META[section.status]
              const StatusIcon = statusMeta.Icon

              return (
                <article
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 rounded-sm border border-white/10 bg-[#0b0b10]/85 p-5 sm:p-8"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                    <span className="font-mono text-xs tracking-[0.2em] text-[#d4a373] uppercase">
                      TOPIC {section.index}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.14em] uppercase ${statusMeta.pillClass}`}
                    >
                      <StatusIcon className="h-3 w-3" />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <h2 className="mt-4 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#f2efe9]">
                    {section.title}
                  </h2>
                  <p className="mt-2 font-sans text-sm sm:text-base text-[#d4a373]/90">
                    {section.summary}
                  </p>

                  <div className="mt-4 space-y-3 font-sans text-sm sm:text-[15px] leading-relaxed text-[#98938a]">
                    {section.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>

                  {section.keyPoints && section.keyPoints.length > 0 && (
                    <ul className="mt-5 space-y-2 rounded-sm border border-white/8 bg-white/[0.02] p-4">
                      {section.keyPoints.map((kp) => (
                        <li
                          key={kp}
                          className="flex items-start gap-2.5 font-sans text-xs sm:text-sm text-[#f2efe9]/90"
                        >
                          <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d4a373]" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.comparisonCards && section.comparisonCards.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {section.comparisonCards.map((card) => (
                        <div
                          key={card.label}
                          className="rounded-sm border border-white/10 bg-[#08080c] p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="font-display text-sm sm:text-base font-semibold text-[#f2efe9]">
                              {card.label}
                            </h3>
                            {card.badge && (
                              <span className="rounded-full border border-[#d4a373]/30 bg-[#d4a373]/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#e9c49a]">
                                {card.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-2 font-sans text-xs sm:text-sm leading-relaxed text-[#98938a]">
                            {card.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {section.codeExamples?.map((ex) => (
                    <CodeExampleBlock key={`${section.id}-${ex.filename}`} example={ex} />
                  ))}
                </article>
              )
            })}

            {/* Previous / Next Topic Navigation + Back to Skills */}
            <nav
              aria-label="Adjacent learning topics"
              className="border-t border-white/10 pt-8 space-y-6"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {prev ? (
                  <Link
                    to={`/learn/${prev.slug}`}
                    className="group flex flex-col justify-between rounded-sm border border-white/12 bg-[#0b0b10] p-5 transition-colors hover:border-[#d4a373]/60"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase group-hover:text-[#d4a373]">
                      <ArrowLeft className="h-3.5 w-3.5" />
                      Previous Topic
                    </span>
                    <span className="mt-2 font-display text-lg font-semibold text-[#f2efe9]">
                      {prev.title}
                    </span>
                  </Link>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {next && (
                  <Link
                    to={`/learn/${next.slug}`}
                    className="group flex flex-col items-end justify-between rounded-sm border border-white/12 bg-[#0b0b10] p-5 text-right transition-colors hover:border-[#d4a373]/60"
                  >
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase group-hover:text-[#d4a373]">
                      Next Topic
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <span className="mt-2 font-display text-lg font-semibold text-[#f2efe9]">
                      {next.title}
                    </span>
                  </Link>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
                <p className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                  {PROFILE.name} • STUDY ARCHIVE
                </p>
                <MagneticButton
                  onClick={handleBackToSkills}
                  cursorLabel="SKILLS"
                  className="rounded-full bg-[#f2efe9] px-6 py-3 font-mono text-xs font-medium tracking-[0.14em] text-[#060608] uppercase hover:bg-[#d4a373]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Skills</span>
                </MagneticButton>
              </div>
            </nav>
          </div>
        </div>
      </main>
    </div>
  )
}
