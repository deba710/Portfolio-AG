import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderGit2,
  FileText,
  GraduationCap,
  Info,
  Loader2,
  Mail,
  RefreshCw,
  Send,
  Star,
  X,
} from 'lucide-react'
import {
  ABOUT_PILLARS,
  JOURNEY_MILESTONES,
  PROFILE,
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategoryFilter,
} from '../../data/portfolio'
import type { ObservatoryRepo } from '../../data/projects'
import {
  formatRepoUpdatedDate,
  type ObservatorySource,
} from '../../services/githubProjects'
import {
  submitContactMessage,
  validateContactFormClient,
  type ContactFieldName,
  type ContactSubmissionResult,
} from '../../services/contactClient'
import {
  getDestinationById,
  UNIVERSE_DESTINATIONS,
  type UniverseWorldId,
} from '../../universe/universeConfig'

interface InformationPanelProps {
  activeWorld: UniverseWorldId
  activeSkillId: string
  observatorySource: ObservatorySource
  repos: ObservatoryRepo[]
  observatoryError: string | null
  onRefreshRepos: () => void
  activeProjectIndex: number
  activeJourneyIndex: number
  onSelectWorld: (world: UniverseWorldId) => void
  onSelectSkill: (skillId: string) => void
  onSelectProject: (index: number) => void
  onSelectJourney: (index: number) => void
}

export const InformationPanel: React.FC<InformationPanelProps> = ({
  activeWorld,
  activeSkillId,
  observatorySource,
  repos,
  observatoryError,
  onRefreshRepos,
  activeProjectIndex,
  activeJourneyIndex,
  onSelectWorld,
  onSelectSkill,
  onSelectProject,
  onSelectJourney,
}) => {
  const [skillFilter, setSkillFilter] = useState<SkillCategoryFilter>('All')
  const [copiedEmail, setCopiedEmail] = useState(false)

  // Contact form state preserving validation & API delivery
  const formLoadedAtRef = useRef<number>(0)
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
    website: '',
  })
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactFieldName, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<ContactSubmissionResult | null>(null)

  useEffect(() => {
    if (activeWorld === 'contact') {
      formLoadedAtRef.current = Date.now()
    }
  }, [activeWorld])

  const filteredSkills = useMemo(() => {
    if (skillFilter === 'All') return SKILLS
    return SKILLS.filter((s) => s.category === skillFilter)
  }, [skillFilter])

  const selectedSkill = useMemo(
    () => SKILLS.find((s) => s.id === activeSkillId) ?? SKILLS[0],
    [activeSkillId]
  )

  if (activeWorld === 'overview') return null

  const worldSpec = getDestinationById(activeWorld)
  const currentIdx = UNIVERSE_DESTINATIONS.findIndex((d) => d.id === activeWorld)
  const prevWorld =
    UNIVERSE_DESTINATIONS[
      (currentIdx - 1 + UNIVERSE_DESTINATIONS.length) % UNIVERSE_DESTINATIONS.length
    ]
  const nextWorld =
    UNIVERSE_DESTINATIONS[(currentIdx + 1) % UNIVERSE_DESTINATIONS.length]

  const activeProject = repos[activeProjectIndex] ?? repos[0] ?? null
  const activeMilestone =
    JOURNEY_MILESTONES[activeJourneyIndex] ?? JOURNEY_MILESTONES[0]

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.links.email)
      setCopiedEmail(true)
      window.setTimeout(() => setCopiedEmail(false), 2200)
    } catch {
      window.location.href = `mailto:${PROFILE.links.email}`
    }
  }

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return

    const errors = validateContactFormClient(formValues)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmissionResult({
        ok: false,
        mode: 'error',
        code: 'CLIENT_VALIDATION_ERROR',
        message: 'Please fix the highlighted fields before sending.',
      })
      return
    }

    setIsSubmitting(true)
    setFieldErrors({})
    setSubmissionResult(null)
    try {
      const elapsedMs = formLoadedAtRef.current
        ? Date.now() - formLoadedAtRef.current
        : 2000
      const result = await submitContactMessage({
        ...formValues,
        elapsedMs,
      })
      setSubmissionResult(result)
      if (result.fieldErrors) setFieldErrors(result.fieldErrors)
      if (result.ok) {
        setFormValues({ name: '', email: '', subject: '', message: '', website: '' })
        formLoadedAtRef.current = Date.now()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <aside
      aria-label={`${worldSpec?.label ?? 'World'} details panel`}
      className="fixed inset-x-3 bottom-18 z-30 flex max-h-[56vh] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#09090e]/92 backdrop-blur-lg shadow-2xl md:inset-x-auto md:bottom-20 md:right-6 md:top-18 md:max-h-none md:w-[440px]"
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-[#d4a373] uppercase">
            WORLD {worldSpec?.index} // {worldSpec?.label}
          </p>
          <p className="font-mono text-[10px] text-[#98938a]">{worldSpec?.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onSelectWorld('overview')}
          aria-label="Return to universe overview"
          className="rounded-full border border-white/15 p-1.5 text-[#98938a] transition-colors hover:border-[#d4a373]/60 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable World Body */}
      <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
        {activeWorld === 'about' && (
          <>
            <div className="flex items-center gap-4">
              {PROFILE.portrait.imageUrl && (
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#0c0c12]">
                  <img
                    src={PROFILE.portrait.imageUrl}
                    alt={PROFILE.portrait.alt}
                    className="h-full w-full object-cover"
                    style={{ objectPosition: '50% 18%' }}
                  />
                </div>
              )}
              <div>
                <h2 className="font-display text-xl font-bold text-[#f2efe9]">
                  {PROFILE.name}
                </h2>
                <p className="font-mono text-[10px] tracking-[0.14em] text-[#d4a373] uppercase">
                  {PROFILE.education.year}
                </p>
                <p className="mt-0.5 font-sans text-xs text-[#98938a]">
                  {PROFILE.education.institution}
                </p>
              </div>
            </div>

            <p className="font-sans text-xs sm:text-sm leading-relaxed text-[#98938a]">
              {PROFILE.intro}
            </p>

            <div className="space-y-2.5">
              {ABOUT_PILLARS.map((pillar) => (
                <div
                  key={pillar.code}
                  className="rounded-lg border border-white/10 bg-[#0d0d14] p-3.5"
                >
                  <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#d4a373]">
                    {pillar.code}
                  </p>
                  <h3 className="mt-1 font-display text-sm font-semibold text-[#f2efe9]">
                    {pillar.title}
                  </h3>
                  <p className="mt-1 font-sans text-xs leading-relaxed text-[#98938a]">
                    {pillar.body}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-white/8 pt-4">
              {PROFILE.interests.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9.5px] text-[#f2efe9]/85"
                >
                  {item}
                </span>
              ))}
            </div>
          </>
        )}

        {activeWorld === 'skills' && (
          <>
            <div className="flex flex-wrap gap-1.5">
              {SKILL_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSkillFilter(cat)}
                  className={`rounded-full border px-2.5 py-1 font-mono text-[9.5px] tracking-[0.1em] uppercase transition-colors ${
                    skillFilter === cat
                      ? 'border-[#f2efe9] bg-[#f2efe9] text-[#060608] font-medium'
                      : 'border-white/12 bg-white/[0.02] text-[#98938a] hover:text-[#f2efe9]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Highlighted Selected Node Card */}
            <div className="rounded-xl border border-[#d4a373]/45 bg-[#0e0e16] p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase">
                <span className="text-[#d4a373]">{selectedSkill.code}</span>
                <span className="text-[#e9c49a]">{selectedSkill.focusLabel}</span>
              </div>
              <h2 className="font-display text-xl font-bold text-[#f2efe9]">
                {selectedSkill.name}
              </h2>
              <p className="font-sans text-xs leading-relaxed text-[#98938a]">
                {selectedSkill.summary}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {selectedSkill.connections.map((c) => (
                    <span
                      key={c}
                      className="rounded border border-white/12 px-2 py-0.5 font-mono text-[9px] text-[#98938a]"
                    >
                      ↔ {c}
                    </span>
                  ))}
                </div>
                <Link
                  to={selectedSkill.route}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#f2efe9] px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#060608] uppercase hover:bg-[#d4a373]"
                >
                  <span>Open Study Guide</span>
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Interactive Constellation Nodes Selector */}
            <div className="space-y-1.5">
              <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#98938a] uppercase">
                Select Constellation Node ({filteredSkills.length})
              </p>
              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {filteredSkills.map((s) => {
                  const selected = s.id === selectedSkill.id
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onSelectSkill(s.id)}
                      className={`flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors ${
                        selected
                          ? 'border-[#d4a373]/60 bg-[#d4a373]/12 text-[#f2efe9]'
                          : 'border-white/10 bg-[#0c0c12] text-[#98938a] hover:border-white/25 hover:text-[#f2efe9]'
                      }`}
                    >
                      <span className="truncate font-sans text-xs font-medium">{s.name}</span>
                      <span className="ml-2 font-mono text-[9px] text-[#d4a373]">
                        {s.code}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </>
        )}

        {activeWorld === 'projects' && (
          <>
            {/* Source status strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0d0d14] px-3 py-2 font-mono text-[9.5px] uppercase">
              <span className="text-[#98938a]">
                {observatorySource === 'loading'
                  ? 'Syncing @deba710...'
                  : observatorySource === 'github'
                    ? `Live GitHub • ${repos.length} ${repos.length === 1 ? 'Repo' : 'Repos'}`
                    : observatorySource === 'empty'
                      ? '0 Public Repositories'
                      : 'Saved Repository Snapshot'}
              </span>
              {observatorySource === 'fallback' && (
                <button
                  type="button"
                  onClick={onRefreshRepos}
                  className="inline-flex items-center gap-1 text-[#d4a373] hover:text-[#e9c49a]"
                >
                  <RefreshCw className="h-2.5 w-2.5" />
                  <span>Retry</span>
                </button>
              )}
            </div>

            {observatorySource === 'fallback' && observatoryError && (
              <p className="font-sans text-[11px] text-[#98938a]">{observatoryError}</p>
            )}

            {observatorySource === 'loading' && (
              <div className="h-44 animate-pulse rounded-xl border border-white/10 bg-[#0d0d14]" />
            )}

            {observatorySource === 'empty' && (
              <div className="rounded-xl border border-white/12 bg-[#0d0d14] p-4 space-y-2.5">
                <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#d4a373] uppercase">
                  BUILD LOG COMING SOON
                </p>
                <h2 className="font-display text-lg font-bold text-[#f2efe9]">
                  Learning in Progress
                </h2>
                <p className="font-sans text-xs leading-relaxed text-[#98938a]">
                  No qualifying public repositories are currently published for @deba710.
                </p>
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-[10px] text-[#f2efe9] uppercase hover:border-[#d4a373]"
                >
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>GitHub (@deba710)</span>
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </div>
            )}

            {observatorySource !== 'loading' && repos.length > 0 && activeProject && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  {repos.map((repo, idx) => (
                    <button
                      key={repo.id}
                      type="button"
                      onClick={() => onSelectProject(idx)}
                      className={`rounded-lg border p-2.5 text-left transition-colors ${
                        idx === activeProjectIndex
                          ? 'border-[#d4a373]/65 bg-[#d4a373]/12'
                          : 'border-white/10 bg-[#0c0c12] hover:border-white/25'
                      }`}
                    >
                      <span className="block font-mono text-[9px] text-[#d4a373]">
                        {repo.blueprintCode} {repo.isFeatured ? '• FEATURED' : ''}
                      </span>
                      <span className="mt-0.5 block truncate font-sans text-xs font-medium text-[#f2efe9]">
                        {repo.name}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="rounded-xl border border-white/12 bg-[#0d0d14] p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[9.5px] uppercase">
                    <span className="text-[#d4a373]">{activeProject.blueprintCode}</span>
                    <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-2.5 py-0.5 text-[#e9c49a]">
                      {activeProject.classification}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#f2efe9]">
                    {activeProject.name}
                  </h2>

                  {activeProject.description ? (
                    <p className="font-sans text-xs leading-relaxed text-[#98938a]">
                      {activeProject.description}
                    </p>
                  ) : (
                    <p className="font-sans text-xs italic text-[#6f8695]">
                      No description provided on GitHub yet.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 font-mono text-[9.5px]">
                    {activeProject.language && (
                      <span className="rounded border border-white/14 bg-white/[0.04] px-2 py-0.5 text-[#f2efe9]">
                        {activeProject.language}
                      </span>
                    )}
                    {activeProject.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded border border-white/10 px-2 py-0.5 text-[#98938a]"
                      >
                        {topic}
                      </span>
                    ))}
                    {observatorySource === 'github' && activeProject.stars !== null && (
                      <span className="inline-flex items-center gap-1 rounded border border-[#d4a373]/35 bg-[#d4a373]/10 px-2 py-0.5 text-[#e9c49a]">
                        <Star className="h-2.5 w-2.5" />
                        {activeProject.stars} Live
                      </span>
                    )}
                  </div>

                  {formatRepoUpdatedDate(activeProject.pushedAt ?? activeProject.updatedAt) && (
                    <p className="flex items-center gap-1.5 font-mono text-[9.5px] text-[#6f8695]">
                      <Calendar className="h-3 w-3" />
                      <span>
                        Updated{' '}
                        {formatRepoUpdatedDate(
                          activeProject.pushedAt ?? activeProject.updatedAt
                        )}
                      </span>
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={activeProject.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f2efe9] uppercase hover:border-[#d4a373] hover:text-[#d4a373]"
                    >
                      <FolderGit2 className="h-3.5 w-3.5" />
                      <span>View Repository</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>

                    {activeProject.homepageUrl && (
                      <a
                        href={activeProject.homepageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#f2efe9] px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.12em] text-[#060608] uppercase hover:bg-[#d4a373]"
                      >
                        <span>Live Site</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeWorld === 'journey' && (
          <>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#0d0d14] p-3">
              <GraduationCap className="h-4 w-4 shrink-0 text-[#d4a373]" />
              <div className="min-w-0">
                <p className="truncate font-display text-xs font-semibold text-[#f2efe9]">
                  {PROFILE.education.degree}
                </p>
                <p className="truncate font-sans text-[11px] text-[#98938a]">
                  {PROFILE.education.institution}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {JOURNEY_MILESTONES.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectJourney(idx)}
                  className={`rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase transition-colors ${
                    idx === activeJourneyIndex
                      ? 'border-[#d4a373] bg-[#d4a373] text-[#060608] font-medium'
                      : 'border-white/12 bg-white/[0.02] text-[#98938a] hover:text-[#f2efe9]'
                  }`}
                >
                  Stage 0{idx + 1}
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[#d4a373]/40 bg-[#0e0e16] p-4 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[9.5px] uppercase">
                <span className="text-[#d4a373]">{activeMilestone.period}</span>
                <span className="text-[#98938a]">{activeMilestone.tag}</span>
              </div>
              <h2 className="font-display text-lg font-bold text-[#f2efe9]">
                {activeMilestone.title}
              </h2>
              <p className="font-mono text-[10.5px] text-[#6f8695]">
                {activeMilestone.subtitle}
              </p>
              <p className="font-sans text-xs leading-relaxed text-[#98938a]">
                {activeMilestone.description}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeMilestone.highlights.map((h) => (
                  <span
                    key={h}
                    className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[9.5px] text-[#f2efe9]/85"
                  >
                    {h}
                  </span>
                ))}
              </div>
            </div>
          </>
        )}

        {activeWorld === 'contact' && (
          <>
            <div className="flex flex-wrap gap-2">
              <a
                href={`mailto:${PROFILE.links.email}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#f2efe9] px-4 py-2 font-mono text-[10.5px] font-medium text-[#060608] hover:bg-[#d4a373]"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>{PROFILE.links.email}</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-2 font-mono text-[10px] text-[#f2efe9] uppercase hover:border-[#d4a373]"
              >
                {copiedEmail ? <Check className="h-3.5 w-3.5 text-[#d4a373]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedEmail ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-lg border border-white/12 bg-[#0d0d14] p-2.5 text-xs text-[#f2efe9] hover:border-[#d4a373]"
              >
                <span>GitHub {PROFILE.links.githubHandle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#d4a373]" />
              </a>
              {!PROFILE.links.linkedinIsPlaceholder ? (
                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-white/12 bg-[#0d0d14] p-2.5 text-xs text-[#f2efe9] hover:border-[#d4a373]"
                >
                  <span className="truncate">LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#d4a373]" />
                </a>
              ) : (
                <Link
                  to="/resume"
                  className="flex items-center justify-between rounded-lg border border-white/12 bg-[#0d0d14] p-2.5 text-xs text-[#f2efe9] hover:border-[#d4a373]"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <FileText className="h-3.5 w-3.5 shrink-0 text-[#d4a373]" aria-hidden="true" />
                    <span className="truncate">Resume (PDF)</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#d4a373]" />
                </Link>
              )}
            </div>

            <form onSubmit={handleContactSubmit} noValidate className="space-y-3 border-t border-white/10 pt-3">
              <div className="hidden" aria-hidden="true">
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={formValues.website}
                  onChange={(e) => setFormValues((v) => ({ ...v, website: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <input
                    type="text"
                    aria-label="Your name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'universe-contact-name-error' : undefined}
                    placeholder="Your name *"
                    value={formValues.name}
                    onChange={(e) => setFormValues((v) => ({ ...v, name: e.target.value }))}
                    className="w-full rounded-lg border border-white/14 bg-[#060609] px-3 py-2 font-sans text-xs text-[#f2efe9] placeholder:text-[#8b857c] focus:border-[#d4a373] focus:outline-none"
                  />
                  {fieldErrors.name && (
                    <p id="universe-contact-name-error" className="mt-1 font-mono text-[9.5px] text-rose-300">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    type="email"
                    aria-label="Your email"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'universe-contact-email-error' : undefined}
                    placeholder="Your email *"
                    value={formValues.email}
                    onChange={(e) => setFormValues((v) => ({ ...v, email: e.target.value }))}
                    className="w-full rounded-lg border border-white/14 bg-[#060609] px-3 py-2 font-sans text-xs text-[#f2efe9] placeholder:text-[#8b857c] focus:border-[#d4a373] focus:outline-none"
                  />
                  {fieldErrors.email && (
                    <p id="universe-contact-email-error" className="mt-1 font-mono text-[9.5px] text-rose-300">
                      {fieldErrors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <input
                  type="text"
                  aria-label="Subject"
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={fieldErrors.subject ? 'universe-contact-subject-error' : undefined}
                  placeholder="Subject *"
                  value={formValues.subject}
                  onChange={(e) => setFormValues((v) => ({ ...v, subject: e.target.value }))}
                  className="w-full rounded-lg border border-white/14 bg-[#060609] px-3 py-2 font-sans text-xs text-[#f2efe9] placeholder:text-[#8b857c] focus:border-[#d4a373] focus:outline-none"
                />
                {fieldErrors.subject && (
                  <p id="universe-contact-subject-error" className="mt-1 font-mono text-[9.5px] text-rose-300">
                    {fieldErrors.subject}
                  </p>
                )}
              </div>

              <div>
                <textarea
                  rows={3}
                  aria-label="Message"
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? 'universe-contact-message-error' : undefined}
                  placeholder="Write your message *"
                  value={formValues.message}
                  onChange={(e) => setFormValues((v) => ({ ...v, message: e.target.value }))}
                  className="w-full rounded-lg border border-white/14 bg-[#060609] px-3 py-2 font-sans text-xs text-[#f2efe9] placeholder:text-[#8b857c] focus:border-[#d4a373] focus:outline-none"
                />
                {fieldErrors.message && (
                  <p id="universe-contact-message-error" className="mt-1 font-mono text-[9.5px] text-rose-300">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#f2efe9] px-4 py-2.5 font-mono text-[10.5px] font-medium tracking-[0.14em] text-[#060608] uppercase hover:bg-[#d4a373] disabled:opacity-60"
              >
                {isSubmitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                <span>{isSubmitting ? 'Sending...' : 'Send Message'}</span>
              </button>

              {submissionResult && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                    submissionResult.mode === 'live'
                      ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                      : submissionResult.mode === 'demo'
                        ? 'border-[#d4a373]/50 bg-[#d4a373]/10 text-[#f2efe9]'
                        : 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {submissionResult.mode === 'live' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  ) : submissionResult.mode === 'demo' ? (
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d4a373]" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
                  )}
                  <span>{submissionResult.message}</span>
                </div>
              )}
            </form>
          </>
        )}
      </div>

      {/* Footer Prev / Next Destination Switcher */}
      <div className="flex items-center justify-between border-t border-white/10 bg-[#07070c] px-5 py-3">
        <button
          type="button"
          onClick={() => onSelectWorld(prevWorld.id)}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#98938a] uppercase hover:text-[#f2efe9]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{prevWorld.label}</span>
        </button>

        <Link
          to="/"
          state={{ scrollTo: activeWorld }}
          className="font-mono text-[9.5px] tracking-[0.14em] text-[#d4a373] uppercase hover:underline"
        >
          Open Section View ↗
        </Link>

        <button
          type="button"
          onClick={() => onSelectWorld(nextWorld.id)}
          className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#98938a] uppercase hover:text-[#f2efe9]"
        >
          <span>{nextWorld.label}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </aside>
  )
}
