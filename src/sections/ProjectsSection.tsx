import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  Calendar,
  Compass,
  ExternalLink,
  FolderGit2,
  RefreshCw,
  Star,
} from 'lucide-react'
import {
  HairlineDraw,
  LineMaskHeading,
  RevealMask,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import type { ObservatoryRepo } from '../data/projects'
import { PROFILE } from '../data/portfolio'
import { useBuildObservatory } from '../hooks/useBuildObservatory'
import { formatRepoUpdatedDate } from '../services/githubProjects'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

export const ProjectsSection: React.FC = () => {
  const { source, repos, errorReason, refresh } = useBuildObservatory()
  const listRef = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const container = listRef.current
    if (!container || reduced || source === 'loading') return

    const mobile = isMobileViewport()
    const items = container.querySelectorAll<HTMLElement>('[data-observatory-card]')
    if (!items.length) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        {
          y: mobile ? MOTION.distance.subtle : MOTION.distance.standard,
          opacity: 0,
          ...(mobile ? {} : { rotationX: 5, transformPerspective: 1100 }),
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
            start: 'top 86%',
            once: true,
          },
        }
      )
    }, container)

    return () => ctx.revert()
  }, [source, repos.length, reduced])

  const featuredRepo = repos.find((r) => r.isFeatured) ?? null
  const secondaryRepos = featuredRepo
    ? repos.filter((r) => r.id !== featuredRepo.id)
    : repos

  const isLiveGitHub = source === 'github'

  const renderRepoMetaPills = (repo: ObservatoryRepo) => {
    const updatedLabel = formatRepoUpdatedDate(repo.pushedAt ?? repo.updatedAt)
    return (
      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px]">
        {repo.language && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.04] px-3 py-1 text-[#f2efe9]">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: repo.accentTone }}
            />
            {repo.language}
          </span>
        )}

        {repo.topics.map((topic) => (
          <span
            key={topic}
            className="rounded-md border border-white/10 bg-white/[0.025] px-2.5 py-0.5 text-[#98938a]"
          >
            {topic}
          </span>
        ))}

        {isLiveGitHub && repo.stars !== null && (
          <span
            title="Live star count fetched from GitHub API"
            className="inline-flex items-center gap-1 rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-2.5 py-0.5 text-[#e9c49a]"
          >
            <Star className="h-3 w-3" />
            <span>{repo.stars} Live GitHub</span>
          </span>
        )}

        {updatedLabel && (
          <span className="inline-flex items-center gap-1 text-[#98938a]">
            <Calendar className="h-3 w-3 text-[#6f8695]" />
            <span>Updated {updatedLabel}</span>
          </span>
        )}
      </div>
    )
  }

  const renderRepoLinks = (repo: ObservatoryRepo) => (
    <div className="flex flex-wrap items-center gap-3 pt-1">
      <a
        href={repo.htmlUrl}
        target="_blank"
        rel="noreferrer"
        data-cursor-label="GITHUB"
        className="group inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#f2efe9] uppercase transition-colors hover:border-[#d4a373] hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
      >
        <FolderGit2 className="h-3.5 w-3.5" />
        <span>View Repository</span>
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
      </a>

      {repo.homepageUrl && (
        <a
          href={repo.homepageUrl}
          target="_blank"
          rel="noreferrer"
          data-cursor-label="LIVE"
          className="group inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-4 py-2 font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
        >
          <span>Live Deployment</span>
          <ExternalLink className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
        </a>
      )}
    </div>
  )

  return (
    <section
      id="projects"
      aria-label="Build Observatory and public GitHub repositories"
      className="relative border-t border-white/8 bg-[#07070b] editorial-grid-bg px-5 py-24 sm:px-8 sm:py-28 md:px-12 lg:px-16 xl:px-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 24% 28%, rgba(212, 163, 115, 0.06), transparent 50%), radial-gradient(circle at 80% 72%, rgba(111, 134, 149, 0.05), transparent 48%)',
        }}
      />

      <div ref={listRef} className="relative z-10 mx-auto max-w-7xl">
        {/* Header Band */}
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <RevealMask>
              <p className="mb-3 font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-[#d4a373] uppercase">
                04 // BUILD OBSERVATORY
              </p>
            </RevealMask>

            <LineMaskHeading
              as="h2"
              className="font-display text-3xl sm:text-5xl lg:text-[3.25rem] font-bold leading-[1.02] tracking-[-0.03em] text-[#f2efe9]"
            >
              Public GitHub Repositories
            </LineMaskHeading>
          </div>

          <RevealMask delay={0.08} className="max-w-md space-y-3">
            <p className="font-sans text-sm sm:text-[15px] leading-relaxed text-[#98938a]">
              Real public repositories from{' '}
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="editorial-link text-[#f2efe9] hover:text-[#d4a373]"
              >
                github.com/deba710
              </a>
              —honestly categorized by evidence as projects, experiments, or ongoing work
              in progress.
            </p>
          </RevealMask>
        </div>

        {/* Telemetry Status Strip */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0b0b10]/90 px-4 py-3 font-mono text-[10px] tracking-[0.14em] uppercase">
          <div className="flex flex-wrap items-center gap-2.5">
            {source === 'loading' && (
              <>
                <span className="h-2 w-2 rounded-full bg-[#d4a373] animate-pulse" />
                <span className="text-[#e9c49a]">
                  Syncing public repositories from GitHub (@deba710)...
                </span>
              </>
            )}

            {source === 'github' && (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-[#f2efe9]">
                  Live GitHub Feed • {repos.length}{' '}
                  {repos.length === 1 ? 'Repository' : 'Repositories'}
                </span>
              </>
            )}

            {source === 'fallback' && (
              <>
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#d4a373]" aria-hidden="true" />
                <span className="text-[#e9c49a]">
                  Saved Repository Snapshot
                </span>
                {errorReason && (
                  <span className="text-[#c8c2b8] normal-case tracking-normal">
                    {errorReason}
                  </span>
                )}
                <button
                  type="button"
                  onClick={refresh}
                  className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-0.5 text-[9.5px] text-[#f2efe9] hover:border-[#d4a373] hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  <RefreshCw className="h-2.5 w-2.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </>
            )}

            {source === 'empty' && (
              <>
                <span className="h-2 w-2 rounded-full bg-[#6f8695]" />
                <span className="text-[#98938a]">
                  GitHub Live Feed • 0 Public Repositories Found
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/universe?world=projects"
              className="inline-flex items-center gap-1.5 text-[#d4a373] transition-colors hover:text-[#e9c49a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>Explore in 3D Universe</span>
            </Link>
          </div>
        </div>

        <HairlineDraw className="mb-10 h-px w-full bg-white/10" />

        {/* Loading State */}
        {source === 'loading' && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className="h-56 animate-pulse rounded-2xl border border-white/10 bg-[#0b0b10] p-6"
              />
            ))}
          </div>
        )}

        {/* Honest Empty State */}
        {source === 'empty' && (
          <div className="rounded-2xl border border-white/12 bg-[#0a0a0f]/95 p-8 sm:p-10 text-center space-y-4">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#d4a373] uppercase">
              BUILD LOG COMING SOON
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#f2efe9]">
              Learning in Progress
            </h3>
            <p className="mx-auto max-w-lg font-sans text-sm text-[#98938a]">
              No qualifying public repositories are currently listed on{' '}
              <span className="text-[#f2efe9]">github.com/deba710</span>. New builds
              will appear here automatically as they are published.
            </p>
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 font-mono text-xs text-[#f2efe9] uppercase hover:border-[#d4a373] hover:text-[#d4a373]"
            >
              <span>Visit @deba710 on GitHub</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        )}

        {/* Featured Observatory Card (only when real repository evidence warrants it) */}
        {source !== 'loading' && featuredRepo && (
          <div data-observatory-card className="mb-8">
            <SpotlightSurface
              as="article"
              tilt
              maxTilt={2.0}
              className="rounded-2xl border border-[#d4a373]/30 bg-[#0a0a10]/95 p-6 sm:p-8 shadow-xl transition-[border-color] duration-300 hover:border-[#d4a373]/60"
            >
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] tracking-[0.2em] uppercase">
                    <span className="text-[#d4a373]">
                      {featuredRepo.blueprintCode} • FEATURED
                    </span>
                    <span className="rounded-full border border-[#d4a373]/40 bg-[#d4a373]/12 px-2.5 py-0.5 text-[9.5px] text-[#e9c49a]">
                      {featuredRepo.classification}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.025em] text-[#f2efe9]">
                    {featuredRepo.name}
                  </h3>

                  {featuredRepo.description ? (
                    <p className="max-w-2xl font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#98938a]">
                      {featuredRepo.description}
                    </p>
                  ) : (
                    <p className="font-sans text-sm italic text-[#6f8695]">
                      No repository description provided on GitHub.
                    </p>
                  )}

                  {renderRepoMetaPills(featuredRepo)}
                  {renderRepoLinks(featuredRepo)}
                </div>

                {/* Honest Verified Telemetry Panel (no fabricated screenshots or metrics) */}
                <div className="lg:col-span-4 rounded-xl border border-white/10 bg-[#07070b] p-5 font-mono text-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                    <span className="text-[#d4a373]">OBSERVATORY RECORD</span>
                    <span>{isLiveGitHub ? 'LIVE' : 'LOCAL'}</span>
                  </div>
                  <div className="space-y-2 text-[11px]">
                    <div className="flex justify-between gap-2">
                      <span className="text-[#98938a]">Repository</span>
                      <span className="truncate text-[#f2efe9]">{featuredRepo.fullName}</span>
                    </div>
                    {featuredRepo.language && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#98938a]">Language</span>
                        <span className="text-[#f2efe9]">{featuredRepo.language}</span>
                      </div>
                    )}
                    <div className="flex justify-between gap-2">
                      <span className="text-[#98938a]">Status</span>
                      <span className="text-[#e9c49a]">{featuredRepo.classification}</span>
                    </div>
                    {isLiveGitHub && featuredRepo.stars !== null && (
                      <div className="flex justify-between gap-2">
                        <span className="text-[#98938a]">Stars (GitHub)</span>
                        <span className="text-[#f2efe9]">{featuredRepo.stars}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </SpotlightSurface>
          </div>
        )}

        {/* Supporting Repositories Grid (Adapts cleanly to 1, 2, or 3+ repos) */}
        {source !== 'loading' && secondaryRepos.length > 0 && (
          <div
            className={`grid grid-cols-1 gap-6 ${
              secondaryRepos.length === 1
                ? 'max-w-3xl'
                : secondaryRepos.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {secondaryRepos.map((repo) => (
              <div key={repo.id} data-observatory-card className="h-full">
                <SpotlightSurface
                  as="article"
                  tilt
                  maxTilt={2.4}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-[#0a0a0f]/95 p-6 transition-[border-color] duration-300 hover:border-[#d4a373]/45"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] tracking-[0.18em] uppercase">
                      <span className="text-[#d4a373]">{repo.blueprintCode}</span>
                      <span className="rounded-full border border-white/12 bg-white/[0.03] px-2.5 py-0.5 text-[9.5px] text-[#98938a]">
                        {repo.classification}
                      </span>
                    </div>

                    <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#f2efe9] transition-colors group-hover:text-[#e9c49a]">
                      {repo.name}
                    </h3>

                    {repo.description ? (
                      <p className="font-sans text-xs sm:text-sm leading-relaxed text-[#98938a]">
                        {repo.description}
                      </p>
                    ) : (
                      <p className="font-sans text-xs sm:text-sm italic text-[#6f8695]">
                        No description provided on GitHub yet.
                      </p>
                    )}
                  </div>

                  <div className="mt-6 space-y-4 border-t border-white/8 pt-4">
                    {renderRepoMetaPills(repo)}
                    {renderRepoLinks(repo)}
                  </div>
                </SpotlightSurface>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
