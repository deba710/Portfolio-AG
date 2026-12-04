import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Code2, ExternalLink, FolderGit2, Terminal, X } from 'lucide-react'
import { FragmentTransitionStage } from '../components/FragmentTransitionStage'
import { MagneticButton } from '../components/MagneticButton'
import {
  HairlineDraw,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { SectionEntryHold } from '../components/SectionEntryHold'
import { PROJECT_SLOTS, type ProjectSlot } from '../data/portfolio'
import { FRAGMENT_PRESETS } from '../lib/fragments'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

interface ProjectVisualMockupProps {
  project: ProjectSlot
  compact?: boolean
}

/**
 * Distinct architectural UI/code mockups for each editable project slot.
 * Communicates technical domain visually while staying strictly honest about placeholder status.
 */
const ProjectVisualMockup: React.FC<ProjectVisualMockupProps> = ({
  project,
  compact = false,
}) => {
  const renderDomainMockup = () => {
    switch (project.id) {
      case 'slot-java-oop':
        return (
          <div className="mx-auto w-full max-w-md rounded-sm border border-white/12 bg-[#07070b]/95 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0d14] px-3.5 py-2 font-mono text-[10px] text-[#98938a]">
              <span className="flex items-center gap-1.5 text-[#d4a373]">
                <Terminal className="h-3 w-3" />
                Main.java
              </span>
              <span>JDK // CONSOLE</span>
            </div>
            <div className="space-y-1 px-4 py-3 font-mono text-[10px] sm:text-[11px] leading-relaxed text-[#f2efe9]/85">
              <p>
                <span className="text-[#d4a373]">public class</span> App {'{'}
              </p>
              <p className="pl-3 text-[#98938a]">
                // Replace with your real Java OOP module
              </p>
              <p className="pl-3">
                <span className="text-[#6f8695]">System</span>.out.println(
                <span className="text-emerald-300/90">&quot;Slot 01 Ready&quot;</span>);
              </p>
              <p>{'}'}</p>
            </div>
            <div className="border-t border-white/10 bg-[#050508] px-4 py-2 font-mono text-[10px] text-emerald-300/80">
              $ javac Main.java &amp;&amp; java Main → Slot 01 Ready
            </div>
          </div>
        )

      case 'slot-web-fundamentals':
        return (
          <div className="mx-auto w-full max-w-md rounded-sm border border-white/12 bg-[#07070b]/95 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0d14] px-3.5 py-2">
              <div className="flex gap-1.5">
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-[#d4a373]/60" />
              </div>
              <span className="font-mono text-[9px] tracking-[0.16em] text-[#98938a]">
                HTML • CSS • JS
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2.5 p-4">
              <div className="col-span-7 space-y-2">
                <div className="h-2.5 w-3/4 rounded-xs bg-[#f2efe9]/25" />
                <div className="h-2 w-full rounded-xs bg-white/10" />
                <div className="h-2 w-5/6 rounded-xs bg-white/10" />
                <div className="mt-3 flex gap-1.5">
                  <span className="h-4 w-4 rounded-full bg-[#060608] ring-1 ring-white/25" />
                  <span className="h-4 w-4 rounded-full bg-[#d4a373]" />
                  <span className="h-4 w-4 rounded-full bg-[#f2efe9]" />
                </div>
              </div>
              <div className="col-span-5 flex flex-col justify-between rounded-xs border border-white/10 bg-[#0c0c13] p-2.5 font-mono text-[9px] text-[#98938a]">
                <span className="text-[#d4a373]">GRID / FLEX</span>
                <span>390px ↔ 1440px</span>
              </div>
            </div>
          </div>
        )

      case 'slot-sql-backend':
        return (
          <div className="mx-auto w-full max-w-md rounded-sm border border-white/12 bg-[#07070b]/95 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0d0d14] px-3.5 py-2 font-mono text-[10px] text-[#98938a]">
              <span className="text-[#d4a373]">SQL // SCHEMA</span>
              <span className="text-emerald-300/80">200 OK</span>
            </div>
            <div className="grid grid-cols-3 border-b border-white/8 px-4 py-2 font-mono text-[9px] text-[#d4a373] uppercase">
              <span>id</span>
              <span>module</span>
              <span>stage</span>
            </div>
            <div className="space-y-1.5 px-4 py-2.5 font-mono text-[10px] text-[#98938a]">
              <div className="grid grid-cols-3 text-[#f2efe9]/85">
                <span>01</span>
                <span>queries</span>
                <span className="text-[#d4a373]">exploring</span>
              </div>
              <div className="grid grid-cols-3">
                <span>02</span>
                <span>rest_api</span>
                <span>exploring</span>
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="mx-auto w-full max-w-md rounded-sm border border-white/12 bg-[#07070b]/95 p-4 shadow-xl transition-transform duration-500 group-hover:scale-[1.03]">
            <div className="flex items-center justify-between font-mono text-[10px] text-[#98938a]">
              <span className="text-[#d4a373]">SANDBOX // GIT</span>
              <span>BRANCH: MAIN</span>
            </div>
            <div className="mt-3 space-y-2 border-l border-[#d4a373]/40 pl-3 font-mono text-[10px] text-[#f2efe9]/80">
              <p>commit 01 — initial experiment setup</p>
              <p className="text-[#98938a]">commit 02 — editable build notes</p>
            </div>
          </div>
        )
    }
  }

  return (
    <SpotlightSurface
      className={`rounded-sm border border-white/12 bg-[#0b0b10] transition-colors duration-300 group-hover:border-[#d4a373]/45 ${
        compact ? 'aspect-[16/9]' : 'aspect-[16/10]'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 75% 25%, ${project.accentTone}1c, transparent 58%), linear-gradient(145deg, #111119 0%, #07070b 100%)`,
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase">
          <span className="rounded-full border border-white/15 bg-[#060608]/85 px-3 py-1 text-[#f2efe9]">
            {project.blueprintCode}
          </span>
          <span className="rounded-full border border-[#d4a373]/40 bg-[#d4a373]/12 px-3 py-1 text-[#e9c49a]">
            Editable Slot
          </span>
        </div>

        <div className="my-auto py-2">{renderDomainMockup()}</div>

        <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[9px] sm:text-[10px] tracking-[0.12em] text-[#98938a]">
          <span className="truncate">{project.placeholderNote}</span>
        </div>
      </div>
    </SpotlightSurface>
  )
}

export const ProjectsSection: React.FC = () => {
  const [modalProject, setModalProject] = useState<ProjectSlot | null>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!modalProject) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalProject(null)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalProject])

  useEffect(() => {
    const container = listRef.current
    if (!container || reduced) return

    const mobile = isMobileViewport()

    const ctx = gsap.context(() => {
      const cards = container.querySelectorAll('[data-project-card]')
      cards.forEach((card) => {
        const media = card.querySelector('[data-project-media]')
        const copy = card.querySelector('[data-project-copy]')

        if (media) {
          gsap.fromTo(
            media,
            {
              y: mobile ? 18 : 32,
              scale: 0.96,
              opacity: 0.35,
              clipPath: mobile ? 'none' : 'inset(8% 0% 0% 0%)',
            },
            {
              y: 0,
              scale: 1,
              opacity: 1,
              clipPath: mobile ? 'none' : 'inset(0% 0% 0% 0%)',
              duration: MOTION.duration.slow,
              ease: MOTION.ease.editorial,
              clearProps: 'clipPath',
              scrollTrigger: {
                trigger: card,
                start: 'top 84%',
                once: true,
              },
            }
          )
        }

        if (copy) {
          gsap.fromTo(
            copy,
            {
              y: mobile ? 16 : 26,
              opacity: 0,
              ...(mobile ? {} : { filter: 'blur(4px)' }),
            },
            {
              y: 0,
              opacity: 1,
              ...(mobile ? {} : { filter: 'blur(0px)' }),
              duration: MOTION.duration.base,
              delay: 0.08,
              ease: MOTION.ease.editorial,
              clearProps: 'filter,transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 82%',
                once: true,
              },
            }
          )
        }
      })
    }, container)

    return () => ctx.revert()
  }, [reduced])

  const firstProject = PROJECT_SLOTS[0]
  const middleProjects = PROJECT_SLOTS.slice(1, 3)
  const lastProject = PROJECT_SLOTS[3]

  const renderProjectDetails = (project: ProjectSlot, compact = false) => (
    <div className="flex flex-col justify-center space-y-3.5 sm:space-y-4">
      <div className="flex items-center gap-3 font-mono text-[10px] sm:text-[11px] tracking-[0.2em] uppercase">
        <span className="text-[#d4a373]">PROJECT {project.index}</span>
        <span className="h-px w-7 bg-white/20" />
        <span className="truncate text-[#98938a]">{project.domain}</span>
      </div>

      <h3
        className={`font-display font-bold tracking-[-0.025em] text-[#f2efe9] ${
          compact
            ? 'text-xl sm:text-3xl lg:text-[2.15rem]'
            : 'text-2xl sm:text-3xl lg:text-4xl'
        }`}
      >
        {project.title}
      </h3>

      <p
        className={`font-sans text-xs sm:text-sm md:text-[15px] leading-relaxed text-[#98938a] ${
          compact ? 'line-clamp-2 sm:line-clamp-none' : ''
        }`}
      >
        {project.description}
      </p>

      <div className="flex flex-wrap gap-1.5 sm:gap-2">
        {project.technologies.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.1em] text-[#f2efe9]/90"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
        <MagneticButton
          href={project.githubUrl}
          target="_blank"
          rel="noreferrer"
          cursorLabel="CODE"
          className="rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 sm:px-5 sm:py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#f2efe9] uppercase hover:border-[#d4a373] hover:text-[#d4a373]"
        >
          <FolderGit2 className="h-3.5 w-3.5" />
          <span>GitHub</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </MagneticButton>

        {project.demoUrl ? (
          <MagneticButton
            href={project.demoUrl}
            target="_blank"
            rel="noreferrer"
            cursorLabel="LIVE"
            className="rounded-full bg-[#f2efe9] px-4 py-2 sm:px-5 sm:py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#060608] uppercase hover:bg-[#d4a373]"
          >
            <span>Live Demo</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </MagneticButton>
        ) : (
          <MagneticButton
            onClick={() => setModalProject(project)}
            cursorLabel="SLOT"
            className="rounded-full border border-[#d4a373]/40 bg-[#d4a373]/10 px-4 py-2 sm:px-5 sm:py-2.5 font-mono text-[11px] tracking-[0.14em] text-[#e9c49a] uppercase hover:bg-[#d4a373]/20"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Slot Info</span>
          </MagneticButton>
        )}
      </div>
    </div>
  )

  const renderExitShowcase = (isReplica: boolean) => (
    <div className="relative flex h-full w-full flex-col justify-between bg-[#08080c] editorial-grid-bg px-5 pb-8 pt-24 sm:px-8 sm:pb-12 sm:pt-28 md:px-12 lg:px-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 22% 35%, rgba(141, 161, 173, 0.09), transparent 52%)',
        }}
      />

      <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
        <div className="flex items-center justify-between border-b border-white/10 pb-3 sm:pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span className="text-[#d4a373]">04 // SELECTED WORKS — FINALE</span>
          <span>SLOT 04 OF 04</span>
        </div>

        <div className="my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
          <div className={`lg:col-span-7 ${isReplica ? '' : 'group'}`}>
            <ProjectVisualMockup project={lastProject} compact />
          </div>
          <div className="lg:col-span-5">{renderProjectDetails(lastProject, true)}</div>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.22em] text-[#98938a] uppercase">
          <span>EDITABLE IN src/data/portfolio.ts</span>
          <span className="text-[#f2efe9]/75">NEXT: TRAJECTORY</span>
        </div>
      </div>
    </div>
  )

  return (
    <section
      id="projects"
      aria-label="Selected projects and editable showcase slots"
      className={`relative ${reduced ? '' : '-mt-[190vh]'}`}
      style={{ zIndex: 30 }}
    >
      {/* Opening 100vh Frame: Header + Editorial Showcase 01 */}
      <SectionEntryHold anchorId="projects" overlapSelf={false} tearVh={90}>
        <div className="relative flex h-full w-full flex-col justify-between bg-[#07070b] editorial-grid-bg px-5 pb-6 pt-22 sm:px-8 sm:pb-10 sm:pt-26 md:px-12 lg:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 75% 28%, rgba(212, 163, 115, 0.085), transparent 50%)',
            }}
          />

          <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-between">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 sm:pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
              <span className="text-[#d4a373]">04 // SELECTED WORKS</span>
              <span>CURATED EDITABLE PROJECT SLOTS</span>
            </div>

            <div className="my-auto grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">{renderProjectDetails(firstProject, true)}</div>
              <div className="lg:col-span-7 group">
                <ProjectVisualMockup project={firstProject} compact />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
              <span>SLOT 01 OF 04 • HONEST STUDENT ARCHIVE</span>
              <span className="text-[#d4a373]">↓ MORE SLOTS</span>
            </div>
          </div>
        </div>
      </SectionEntryHold>

      {/* Scrollable Middle Showcases (Slots 02 & 03) */}
      <div
        ref={listRef}
        className="relative bg-[#07070b] px-5 py-14 sm:px-8 sm:py-20 md:px-12 lg:px-16"
      >
        <div className="mx-auto max-w-7xl space-y-14 sm:space-y-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <RevealMask>
              <p className="font-mono text-[10px] tracking-[0.24em] text-[#d4a373] uppercase">
                UPCOMING BUILDS
              </p>
              <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#f2efe9]">
                Practice &amp; Experimentation Archive
              </h2>
            </RevealMask>
            <p className="max-w-md font-sans text-xs sm:text-sm text-[#98938a]">
              Clearly labeled slots prepared for upcoming Java, web fundamentals, and
              database builds—no invented achievements or fabricated demos.
            </p>
          </div>

          <HairlineDraw className="h-px w-full bg-white/10" />

          {middleProjects.map((project, idx) => {
            const reverse = idx % 2 === 1
            return (
              <article
                key={project.id}
                data-project-card
                className="grid grid-cols-1 items-center gap-8 border-b border-white/10 pb-14 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  data-project-media
                  className={`group lg:col-span-7 ${reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <ProjectVisualMockup project={project} />
                </div>
                <div
                  data-project-copy
                  className={`lg:col-span-5 ${reverse ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  {renderProjectDetails(project)}
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* Exit Transition Stage */}
      <FragmentTransitionStage
        preTearVh={22}
        tearVh={90}
        preset={FRAGMENT_PRESETS.projectsToJourney}
        zIndex={30}
        renderStage={renderExitShowcase}
      />

      {/* Editable Demo Placeholder Modal */}
      {modalProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="placeholder-modal-title"
          className="fixed inset-0 z-[700] flex items-center justify-center bg-[#060608]/85 p-5 backdrop-blur-md"
          onClick={() => setModalProject(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-sm border border-white/15 bg-[#0e0e14] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalProject(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 rounded-full border border-white/15 p-2 text-[#98938a] hover:text-[#f2efe9]"
            >
              <X className="h-4 w-4" />
            </button>

            <p className="font-mono text-[10px] tracking-[0.22em] text-[#d4a373] uppercase">
              {modalProject.blueprintCode} // PLACEHOLDER NOTICE
            </p>
            <h4
              id="placeholder-modal-title"
              className="mt-2 font-display text-2xl font-bold text-[#f2efe9]"
            >
              {modalProject.title}
            </h4>
            <p className="mt-3 font-sans text-sm leading-relaxed text-[#98938a]">
              This showcase slot intentionally uses an editable placeholder rather than a
              fabricated demo. Once this project is ready, update{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-[#e9c49a]">
                src/data/portfolio.ts
              </code>{' '}
              with the live deployment URL, visual preview, and repository details.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={modalProject.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-5 py-2.5 font-mono text-xs font-medium tracking-[0.12em] text-[#060608] uppercase hover:bg-[#d4a373]"
              >
                <span>Visit GitHub Profile</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <button
                type="button"
                onClick={() => setModalProject(null)}
                className="rounded-full border border-white/15 px-5 py-2.5 font-mono text-xs tracking-[0.12em] text-[#98938a] uppercase hover:text-[#f2efe9]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
