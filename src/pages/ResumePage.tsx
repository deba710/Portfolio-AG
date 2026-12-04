import React, { useEffect, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mail, Printer, Search } from 'lucide-react'
import { useCommandDeck } from '../components/commandDeck/useCommandDeck'
import { PROFILE, SKILLS, type SkillItem } from '../data/portfolio'
import { useBuildObservatory } from '../hooks/useBuildObservatory'
import { formatRepoUpdatedDate } from '../services/githubProjects'

interface SkillGroup {
  label: string
  items: SkillItem[]
}

function formatReadableUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '')
}

export const ResumePage: React.FC = () => {
  const navigate = useNavigate()
  const { repos, source } = useBuildObservatory()
  const { isOpen: isDeckOpen, openDeck, shortcutLabel } = useCommandDeck()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    const previousTitle = document.title
    document.title = `${PROFILE.firstName} ${PROFILE.lastName} — Resume`
    return () => {
      document.title = previousTitle
    }
  }, [])

  const skillGroups = useMemo<SkillGroup[]>(() => {
    const groups: Array<{ focusLabel: string; heading: string }> = [
      { focusLabel: 'Currently Learning', heading: 'Currently Learning' },
      { focusLabel: 'Daily Tool', heading: 'Daily Tools' },
      { focusLabel: 'Exploring', heading: 'Currently Exploring' },
    ]

    return groups
      .map(({ focusLabel, heading }) => ({
        label: heading,
        items: SKILLS.filter((skill) => skill.focusLabel === focusLabel),
      }))
      .filter((group) => group.items.length > 0)
  }, [])

  const handlePrint = () => {
    window.print()
  }

  const handleContactJump = () => {
    window.scrollTo({ top: 0, behavior: 'auto' })
    navigate('/', { state: { scrollTo: 'contact' } })
  }

  const verifiedLinks = [
    {
      label: PROFILE.links.email,
      href: `mailto:${PROFILE.links.email}`,
      external: false,
    },
    {
      label: formatReadableUrl(PROFILE.links.github),
      href: PROFILE.links.github,
      external: true,
    },
    ...(!PROFILE.links.linkedinIsPlaceholder
      ? [
          {
            label: formatReadableUrl(PROFILE.links.linkedin),
            href: PROFILE.links.linkedin,
            external: true,
          },
        ]
      : []),
  ]

  return (
    <div className="resume-page-shell min-h-screen bg-[#060608] text-[#f2efe9] pb-20 print:pb-0">
      {/* Screen-only Action Toolbar (hidden when printing / saving PDF) */}
      <header className="no-print sticky top-0 z-[400] border-b border-white/10 bg-[#060608]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#f2efe9] uppercase transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portfolio</span>
            </Link>

            <button
              type="button"
              onClick={handleContactJump}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 font-mono text-[10.5px] tracking-[0.14em] text-[#c8c2b8] uppercase transition-colors hover:border-[#d4a373]/60 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Mail className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
              <span>Contact</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => openDeck(e.currentTarget)}
              aria-label={`Open Command Deck (${shortcutLabel})`}
              aria-haspopup="dialog"
              aria-expanded={isDeckOpen}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-3 py-2 font-mono text-[10px] tracking-[0.12em] text-[#d8d3ca] transition-colors hover:border-[#d4a373]/60 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Search className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
              <kbd className="text-[10px] text-[#98938a]">{shortcutLabel}</kbd>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              aria-label="Print or save resume as PDF"
              className="inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-4 py-2 font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Column ATS-Friendly Resume Document */}
      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-8 sm:pt-10 print:max-w-none print:p-0">
        <article
          aria-label={`Resume of ${PROFILE.firstName} ${PROFILE.lastName}`}
          className="resume-sheet rounded-xl border border-white/12 bg-[#0b0b0f] px-5 py-7 shadow-2xl sm:px-10 sm:py-10"
        >
          {/* Header Block */}
          <header className="border-b border-white/12 pb-5 print:pb-3.5">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#f2efe9] sm:text-3xl print:text-[20pt] print:leading-tight">
                {PROFILE.name}
              </h1>
              <span className="resume-muted font-mono text-xs text-[#98938a] print:text-[9.5pt]">
                {PROFILE.education.location}
              </span>
            </div>

            <p className="resume-accent mt-1 font-sans text-sm font-medium text-[#d4a373] sm:text-[15px] print:text-[10.5pt]">
              {PROFILE.role}
            </p>

            {/* Clickable + Text-Readable Contact Line */}
            <ul
              aria-label="Contact information and verified links"
              className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-xs text-[#d8d3ca] print:mt-2 print:text-[9pt]"
            >
              {verifiedLinks.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    className="underline decoration-white/20 underline-offset-4 transition-colors hover:text-[#d4a373] hover:decoration-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </header>

          {/* Summary */}
          <section aria-labelledby="resume-summary" className="mt-6 print:mt-4">
            <h2
              id="resume-summary"
              className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d4a373] uppercase print:text-[9.5pt]"
            >
              Summary
            </h2>
            <p className="mt-2.5 font-sans text-sm leading-relaxed text-[#d8d3ca] print:mt-1.5 print:text-[9.8pt] print:leading-[1.42]">
              {PROFILE.intro}
            </p>
          </section>

          {/* Education */}
          <section aria-labelledby="resume-education" className="mt-6 print:mt-4">
            <h2
              id="resume-education"
              className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d4a373] uppercase print:text-[9.5pt]"
            >
              Education
            </h2>
            <div className="resume-entry mt-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between print:mt-2">
              <div>
                <h3 className="font-sans text-[15px] font-semibold text-[#f2efe9] print:text-[10.5pt]">
                  {PROFILE.education.degree}
                </h3>
                <p className="resume-muted font-sans text-sm text-[#c8c2b8] print:text-[9.8pt]">
                  {PROFILE.education.institution}
                </p>
              </div>
              <div className="resume-muted font-mono text-xs text-[#98938a] sm:text-right print:text-[9pt]">
                <p>{PROFILE.education.year}</p>
                <p>{PROFILE.education.location}</p>
              </div>
            </div>
          </section>

          {/* Technical Skills (grouped honestly by current experience level) */}
          <section aria-labelledby="resume-skills" className="mt-6 print:mt-4">
            <h2
              id="resume-skills"
              className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d4a373] uppercase print:text-[9.5pt]"
            >
              Technical Skills
            </h2>
            <div className="mt-3 space-y-2.5 print:mt-2 print:space-y-1.5">
              {skillGroups.map((group) => (
                <div
                  key={group.label}
                  className="resume-entry flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3 print:flex-row"
                >
                  <span className="resume-muted shrink-0 font-mono text-xs font-medium text-[#d4a373] sm:w-44 print:w-40 print:text-[9.2pt]">
                    {group.label}:
                  </span>
                  <p className="font-sans text-sm text-[#f2efe9] print:text-[9.8pt]">
                    {group.items.map((item) => item.name).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Public Repositories & Projects */}
          <section aria-labelledby="resume-projects" className="mt-6 print:mt-4">
            <h2
              id="resume-projects"
              className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d4a373] uppercase print:text-[9.5pt]"
            >
              Public Repositories &amp; Projects
            </h2>

            {source === 'empty' && repos.length === 0 ? (
              <p className="resume-muted mt-3 font-sans text-sm text-[#98938a] print:text-[9.5pt]">
                Public repositories are tracked on{' '}
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="underline"
                >
                  {formatReadableUrl(PROFILE.links.github)}
                </a>
                .
              </p>
            ) : (
              <div className="mt-3 space-y-4 print:mt-2 print:space-y-2.5">
                {repos.map((repo) => {
                  const updatedLabel = formatRepoUpdatedDate(repo.updatedAt)
                  return (
                    <div
                      key={repo.id}
                      className="resume-entry border-l-2 border-white/12 pl-3.5 print:border-l print:border-slate-300 print:pl-3"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                        <h3 className="font-sans text-[15px] font-semibold text-[#f2efe9] print:text-[10.5pt]">
                          {repo.name}
                          <span className="resume-muted ml-2 font-mono text-[11px] font-normal text-[#98938a] print:text-[8.8pt]">
                            — {repo.classification}
                            {repo.language ? ` (${repo.language})` : ''}
                          </span>
                        </h3>
                        {updatedLabel && (
                          <span className="resume-muted font-mono text-[11px] text-[#98938a] print:text-[8.8pt]">
                            Updated {updatedLabel}
                          </span>
                        )}
                      </div>

                      <p className="mt-1 font-sans text-sm leading-relaxed text-[#c8c2b8] print:mt-0.5 print:text-[9.5pt] print:leading-[1.38]">
                        {repo.description ||
                          `Public ${repo.language ? `${repo.language} ` : ''}repository on GitHub (${PROFILE.links.githubHandle}).`}
                      </p>

                      <p className="resume-muted mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-[#98938a] print:mt-0.5 print:text-[8.6pt]">
                        <span>
                          Repository:{' '}
                          <a
                            href={repo.htmlUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#d8d3ca] underline decoration-white/20 underline-offset-2 hover:text-[#d4a373]"
                          >
                            {formatReadableUrl(repo.htmlUrl)}
                          </a>
                        </span>
                        {repo.homepageUrl && (
                          <span>
                            Live URL:{' '}
                            <a
                              href={repo.homepageUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[#d8d3ca] underline decoration-white/20 underline-offset-2 hover:text-[#d4a373]"
                            >
                              {formatReadableUrl(repo.homepageUrl)}
                            </a>
                          </span>
                        )}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Learning & Future Interests */}
          <section aria-labelledby="resume-interests" className="mt-6 print:mt-4">
            <h2
              id="resume-interests"
              className="border-b border-white/10 pb-1.5 font-mono text-[11px] font-semibold tracking-[0.18em] text-[#d4a373] uppercase print:text-[9.5pt]"
            >
              Learning &amp; Future Interests
            </h2>
            <p className="mt-2.5 font-sans text-sm leading-relaxed text-[#d8d3ca] print:mt-1.5 print:text-[9.6pt]">
              {PROFILE.interests.join(' • ')}
            </p>
          </section>
        </article>

        {/* Screen-only bottom actions for easy portfolio navigation */}
        <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 px-1 font-mono text-xs text-[#98938a]">
          <Link
            to="/"
            className="editorial-link text-[#d8d3ca] hover:text-[#d4a373]"
          >
            ← Return to interactive portfolio
          </Link>
          <button
            type="button"
            onClick={handleContactJump}
            className="editorial-link text-[#d8d3ca] hover:text-[#d4a373]"
          >
            Send a message via Contact form →
          </button>
        </div>
      </main>
    </div>
  )
}

export default ResumePage
