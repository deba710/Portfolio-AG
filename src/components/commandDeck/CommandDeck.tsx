import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  CornerDownLeft,
  FolderGit2,
  Hash,
  Mail,
  Search,
  X,
} from 'lucide-react'
import { LEARNING_GUIDES } from '../../data/learning'
import { NAV_CHAPTERS, PROFILE, SKILLS } from '../../data/portfolio'
import { useBuildObservatory } from '../../hooks/useBuildObservatory'
import { UNIVERSE_DESTINATIONS } from '../../universe/universeConfig'
import { useCommandDeck } from './useCommandDeck'

type CommandCategory =
  | 'Section'
  | 'Universe'
  | 'Study Guide'
  | 'Repository'
  | 'Contact'

interface DeckCommand {
  id: string
  category: CommandCategory
  title: string
  subtitle: string
  destination: string
  isExternal?: boolean
  keywords: string[]
  execute: () => void
}

const CATEGORY_ORDER: CommandCategory[] = [
  'Section',
  'Universe',
  'Study Guide',
  'Repository',
  'Contact',
]

const CATEGORY_GROUP_LABEL: Record<CommandCategory, string> = {
  Section: 'Sections',
  Universe: 'Developer Universe',
  'Study Guide': 'Study Guides',
  Repository: 'Repositories',
  Contact: 'Contact & GitHub',
}

function getCategoryIcon(category: CommandCategory, isExternal?: boolean) {
  switch (category) {
    case 'Section':
      return Hash
    case 'Universe':
      return Compass
    case 'Study Guide':
      return BookOpen
    case 'Repository':
      return FolderGit2
    case 'Contact':
      return isExternal ? ArrowUpRight : Mail
  }
}

function scoreCommand(cmd: DeckCommand, terms: string[], rawQuery: string): number {
  const titleLower = cmd.title.toLowerCase()
  const destLower = cmd.destination.toLowerCase()
  const subLower = cmd.subtitle.toLowerCase()
  const catLower = cmd.category.toLowerCase()
  const keywordsLower = cmd.keywords.map((k) => k.toLowerCase())

  for (const term of terms) {
    const matches =
      titleLower.includes(term) ||
      destLower.includes(term) ||
      subLower.includes(term) ||
      catLower.includes(term) ||
      keywordsLower.some((kw) => kw.includes(term))
    if (!matches) return -1
  }

  let score = 0
  if (titleLower === rawQuery) score += 120
  else if (titleLower.startsWith(rawQuery)) score += 80
  else if (titleLower.includes(rawQuery)) score += 50

  if (keywordsLower.some((kw) => kw === rawQuery)) score += 70
  else if (keywordsLower.some((kw) => kw.startsWith(rawQuery))) score += 40

  for (const term of terms) {
    if (titleLower.startsWith(term)) score += 30
    else if (titleLower.includes(term)) score += 18
    if (destLower.includes(term)) score += 10
    if (keywordsLower.some((kw) => kw.includes(term))) score += 12
    if (catLower.includes(term)) score += 6
  }

  return score
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selectors =
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  return Array.from(container.querySelectorAll<HTMLElement>(selectors)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  )
}

const CommandDeckDialog: React.FC = () => {
  const { closeDeck, navigateToSection, shortcutLabel } = useCommandDeck()
  const navigate = useNavigate()
  const location = useLocation()
  const { repos } = useBuildObservatory()

  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)

  const dialogRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const backdropPointerDownRef = useRef(false)
  const optionRefs = useRef<Record<string, HTMLButtonElement | null>>({})

  const commands = useMemo<DeckCommand[]>(() => {
    const goToSection = (sectionId: string) => {
      if (location.pathname === '/' && navigateToSection(sectionId)) {
        return
      }
      navigate('/', { state: { scrollTo: sectionId } })
    }

    const sectionCommands: DeckCommand[] = [
      ...NAV_CHAPTERS.map((chapter) => ({
        id: `section-${chapter.id}`,
        category: 'Section' as const,
        title: chapter.id === 'hero' ? 'Prologue (Top)' : chapter.label,
        subtitle:
          chapter.id === 'hero'
            ? `${PROFILE.name} — Hero introduction`
            : `Section ${chapter.index} on portfolio page`,
        destination: `#${chapter.id}`,
        keywords: [chapter.id, chapter.label.toLowerCase(), chapter.index, 'section', 'jump'],
        execute: () => goToSection(chapter.id),
      })),
      {
        id: 'section-resume',
        category: 'Section',
        title: 'Resume (Printable / PDF)',
        subtitle: 'Recruiter-ready ATS view of verified background & skills',
        destination: '/resume',
        keywords: ['resume', 'cv', 'pdf', 'print', 'recruiter', 'education', 'skills'],
        execute: () => navigate('/resume'),
      },
    ]

    const universeCommands: DeckCommand[] = [
      {
        id: 'universe-overview',
        category: 'Universe',
        title: 'Open Developer Universe',
        subtitle: 'Interactive 3D observatory overview (00 Core)',
        destination: '/universe',
        keywords: ['universe', '3d', 'observatory', 'overview', 'core', 'three'],
        execute: () => navigate('/universe'),
      },
      ...UNIVERSE_DESTINATIONS.map((world) => ({
        id: `universe-${world.id}`,
        category: 'Universe' as const,
        title: `Universe World ${world.index}: ${world.label}`,
        subtitle: world.subtitle,
        destination: `/universe?world=${world.id}`,
        keywords: [
          'universe',
          'world',
          world.id,
          world.label.toLowerCase(),
          world.index,
          world.subtitle.toLowerCase(),
        ],
        execute: () => navigate(`/universe?world=${world.id}`),
      })),
    ]

    const skillBySlug = new Map(SKILLS.map((skill) => [skill.slug, skill]))
    const guideCommands: DeckCommand[] = LEARNING_GUIDES.map((guide) => {
      const skill = skillBySlug.get(guide.slug)
      return {
        id: `guide-${guide.slug}`,
        category: 'Study Guide',
        title: guide.title,
        subtitle: `${guide.code} • ${guide.subtitle}`,
        destination: `/learn/${guide.slug}`,
        keywords: [
          guide.slug,
          guide.code.toLowerCase(),
          guide.category.toLowerCase(),
          'guide',
          'study',
          'learn',
          ...(skill ? [skill.name.toLowerCase(), ...skill.connections] : []),
          ...guide.sections.map((s) => s.title.toLowerCase()),
        ],
        execute: () => navigate(`/learn/${guide.slug}`),
      }
    })

    const repoCommands: DeckCommand[] = repos.map((repo) => ({
      id: `repo-${repo.id}`,
      category: 'Repository',
      title: repo.name,
      subtitle: `${repo.classification}${repo.language ? ` • ${repo.language}` : ''}${
        repo.description ? ` — ${repo.description}` : ''
      }`,
      destination: `github.com/${repo.fullName}`,
      isExternal: true,
      keywords: [
        'repository',
        'repo',
        'project',
        'github',
        repo.name.toLowerCase(),
        repo.classification.toLowerCase(),
        ...(repo.language ? [repo.language.toLowerCase()] : []),
        ...repo.topics.map((t) => t.toLowerCase()),
      ],
      execute: () => {
        window.open(repo.htmlUrl, '_blank', 'noopener,noreferrer')
      },
    }))

    const contactCommands: DeckCommand[] = [
      {
        id: 'contact-github-profile',
        category: 'Contact',
        title: `GitHub Profile (${PROFILE.links.githubHandle})`,
        subtitle: `Open public repositories & profile for ${PROFILE.firstName}`,
        destination: 'github.com/deba710',
        isExternal: true,
        keywords: ['github', 'profile', 'deba710', 'repositories', 'code'],
        execute: () => {
          window.open(PROFILE.links.github, '_blank', 'noopener,noreferrer')
        },
      },
      {
        id: 'contact-email-direct',
        category: 'Contact',
        title: 'Send Email',
        subtitle: `Compose email to ${PROFILE.links.email}`,
        destination: PROFILE.links.email,
        keywords: ['email', 'mail', 'mailto', 'contact', 'message', PROFILE.links.email],
        execute: () => {
          window.location.href = `mailto:${PROFILE.links.email}`
        },
      },
    ]

    return [
      ...sectionCommands,
      ...universeCommands,
      ...guideCommands,
      ...repoCommands,
      ...contactCommands,
    ]
  }, [location.pathname, navigate, navigateToSection, repos])

  const filteredCommands = useMemo(() => {
    const raw = query.trim().toLowerCase()
    if (!raw) return commands
    const terms = raw.split(/\s+/).filter(Boolean)

    return commands
      .map((cmd, idx) => ({
        cmd,
        idx,
        score: scoreCommand(cmd, terms, raw),
      }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score || a.idx - b.idx)
      .map((entry) => entry.cmd)
  }, [commands, query])

  const { groupedSections, orderedCommands } = useMemo(() => {
    const groups =
      query.trim().length > 0
        ? [{ label: 'Matching Commands', items: filteredCommands }]
        : CATEGORY_ORDER.map((category) => ({
            label: CATEGORY_GROUP_LABEL[category],
            items: filteredCommands.filter((cmd) => cmd.category === category),
          })).filter((group) => group.items.length > 0)

    const ordered = groups.flatMap((group) => group.items)
    const indexById = new Map(ordered.map((cmd, index) => [cmd.id, index]))
    const indexedGroups = groups.map((group) => ({
      label: group.label,
      items: group.items.map((cmd) => ({
        cmd,
        flatIndex: indexById.get(cmd.id) ?? 0,
      })),
    }))

    return {
      groupedSections: indexedGroups,
      orderedCommands: ordered,
    }
  }, [filteredCommands, query])

  const clampedIndex =
    orderedCommands.length === 0
      ? -1
      : Math.min(selectedIndex, orderedCommands.length - 1)

  // Focus search input cleanly on open and capture Escape even if focus sits on non-interactive modal chrome
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })

    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        closeDeck(true)
      }
    }

    window.addEventListener('keydown', onWindowKeyDown, true)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onWindowKeyDown, true)
    }
  }, [closeDeck])

  // Keep keyboard-selected row scrolled into view inside the dialog list
  useEffect(() => {
    if (clampedIndex < 0) return
    const activeCmd = orderedCommands[clampedIndex]
    if (!activeCmd) return
    optionRefs.current[activeCmd.id]?.scrollIntoView({ block: 'nearest' })
  }, [clampedIndex, orderedCommands])

  const runCommand = (cmd: DeckCommand) => {
    closeDeck(false)
    cmd.execute()
  }

  const handleDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closeDeck(true)
      return
    }

    if (e.key === 'Tab') {
      const dialog = dialogRef.current
      if (!dialog) return
      const focusables = getFocusableElements(dialog)
      if (focusables.length === 0) {
        e.preventDefault()
        return
      }
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (!active || !dialog.contains(active)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
        return
      }

      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
      return
    }

    if (e.key === 'ArrowDown') {
      if (orderedCommands.length === 0) return
      e.preventDefault()
      setSelectedIndex((prev) => {
        const current = Math.min(prev, orderedCommands.length - 1)
        return (current + 1) % orderedCommands.length
      })
      return
    }

    if (e.key === 'ArrowUp') {
      if (orderedCommands.length === 0) return
      e.preventDefault()
      setSelectedIndex((prev) => {
        const current = Math.min(prev, orderedCommands.length - 1)
        return (current - 1 + orderedCommands.length) % orderedCommands.length
      })
      return
    }

    if (e.key === 'Enter' && e.target === inputRef.current) {
      const targetCmd = clampedIndex >= 0 ? orderedCommands[clampedIndex] : undefined
      if (targetCmd) {
        e.preventDefault()
        runCommand(targetCmd)
      }
    }
  }

  const activeCommand = clampedIndex >= 0 ? orderedCommands[clampedIndex] : undefined

  return (
    <div
      data-lenis-prevent
      onMouseDown={(e) => {
        backdropPointerDownRef.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (backdropPointerDownRef.current && e.target === e.currentTarget) {
          closeDeck(true)
        }
        backdropPointerDownRef.current = false
      }}
      className="fixed inset-0 z-[750] flex items-start justify-center bg-[#050508]/80 px-3 pt-4 backdrop-blur-[3px] sm:px-6 sm:pt-[min(12vh,88px)]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Portfolio Command Deck"
        data-command-deck-dialog="true"
        onKeyDown={handleDialogKeyDown}
        className="command-deck-panel relative w-full max-w-xl overflow-hidden rounded-xl border border-white/15 bg-[#0b0b0f] text-[#f2efe9] shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
      >
        {/* Subtle copper observatory top hairline */}
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#d4a373]/55 to-transparent"
        />

        {/* Search Input Row */}
        <div className="flex items-center gap-2.5 border-b border-white/10 px-3.5 py-3 sm:px-4">
          <Search
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[#d4a373]"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedIndex(0)
            }}
            placeholder="Jump to sections, guides, projects, or worlds..."
            aria-label="Search portfolio commands"
            role="combobox"
            aria-expanded={true}
            aria-controls="command-deck-listbox"
            aria-activedescendant={
              activeCommand ? `command-deck-option-${activeCommand.id}` : undefined
            }
            aria-autocomplete="list"
            spellCheck={false}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent font-sans text-sm text-[#f2efe9] placeholder:text-[#868077] focus:outline-none"
          />

          {query.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSelectedIndex(0)
                inputRef.current?.focus({ preventScroll: true })
              }}
              aria-label="Clear search query"
              className="rounded-md border border-white/10 px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-[#b4aea4] uppercase transition-colors hover:border-white/25 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
            >
              Clear
            </button>
          )}

          <button
            type="button"
            onClick={() => closeDeck(true)}
            aria-label="Close Command Deck"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-white/[0.03] text-[#c8c2b8] transition-colors hover:border-[#d4a373]/50 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status live region for assistive tech */}
        <p className="sr-only" aria-live="polite">
          {filteredCommands.length === 0
            ? 'No matching commands found.'
            : `${filteredCommands.length} commands available.`}
        </p>

        {/* Results List */}
        <div
          id="command-deck-listbox"
          role="listbox"
          aria-label="Portfolio navigation commands"
          data-lenis-prevent
          className="max-h-[min(64vh,420px)] overflow-y-auto overscroll-contain p-2"
        >
          {filteredCommands.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase">
                NO MATCHES
              </p>
              <p className="mt-2 font-sans text-sm text-[#c8c2b8]">
                No commands matched “{query.trim()}”.
              </p>
              <p className="mt-1 font-sans text-xs text-[#8e887f]">
                Try searching for About, Java, HTML, Mission-Control, Universe, or Email.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setSelectedIndex(0)
                  inputRef.current?.focus({ preventScroll: true })
                }}
                className="mt-4 inline-flex items-center rounded-full border border-white/15 bg-white/[0.04] px-4 py-1.5 font-mono text-[10px] tracking-[0.14em] text-[#f2efe9] uppercase transition-colors hover:border-[#d4a373]/60 hover:text-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                Reset search
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {groupedSections.map((group) => (
                <div key={group.label}>
                  <p className="px-2.5 pb-1.5 pt-1 font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                    {group.label}
                  </p>
                  <div className="space-y-1">
                    {group.items.map(({ cmd, flatIndex }) => {
                      const isSelected = flatIndex === clampedIndex
                      const Icon = getCategoryIcon(cmd.category, cmd.isExternal)

                      return (
                        <button
                          key={cmd.id}
                          id={`command-deck-option-${cmd.id}`}
                          ref={(el) => {
                            optionRefs.current[cmd.id] = el
                          }}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onMouseEnter={() => setSelectedIndex(flatIndex)}
                          onClick={() => runCommand(cmd)}
                          className={`group flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] motion-reduce:transition-none ${
                            isSelected
                              ? 'border-[#d4a373]/45 bg-[#d4a373]/12 text-[#f2efe9]'
                              : 'border-transparent bg-transparent text-[#d8d3ca] hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors motion-reduce:transition-none ${
                                isSelected
                                  ? 'border-[#d4a373]/45 bg-[#d4a373]/15 text-[#e9c49a]'
                                  : 'border-white/10 bg-[#121218] text-[#98938a]'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>

                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate font-sans text-sm font-medium text-[#f2efe9]">
                                  {cmd.title}
                                </span>
                                {cmd.isExternal && (
                                  <ArrowUpRight
                                    className="h-3 w-3 shrink-0 text-[#98938a]"
                                    aria-hidden="true"
                                  />
                                )}
                              </div>
                              <p className="truncate font-sans text-xs text-[#98938a]">
                                {cmd.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`hidden sm:inline max-w-[165px] truncate rounded border px-2 py-0.5 font-mono text-[10px] ${
                                isSelected
                                  ? 'border-[#d4a373]/35 bg-[#0d0d13] text-[#e9c49a]'
                                  : 'border-white/10 bg-[#121218] text-[#98938a]'
                              }`}
                            >
                              {cmd.destination}
                            </span>
                            {isSelected && (
                              <CornerDownLeft
                                className="h-3.5 w-3.5 text-[#d4a373]"
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Guidance & Result Count */}
        <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-[#08080c] px-4 py-2 font-mono text-[10px] tracking-[0.12em] text-[#98938a]">
          <div className="hidden sm:flex items-center gap-3">
            <span>
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[#d8d3ca]">
                ↑↓
              </kbd>{' '}
              Navigate
            </span>
            <span>
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[#d8d3ca]">
                Enter
              </kbd>{' '}
              Open
            </span>
            <span>
              <kbd className="rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[#d8d3ca]">
                Esc
              </kbd>{' '}
              Close
            </span>
          </div>
          <span className="sm:hidden whitespace-nowrap">Tap to open</span>

          <div className="ml-auto flex shrink-0 items-center gap-2 whitespace-nowrap uppercase">
            <span>{filteredCommands.length} Results</span>
            <span aria-hidden="true" className="text-white/25">
              •
            </span>
            <span className="text-[#d4a373]">{shortcutLabel}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export const CommandDeck: React.FC = () => {
  const { isOpen } = useCommandDeck()
  if (!isOpen) return null
  return <CommandDeckDialog />
}
