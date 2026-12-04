import {
  VERIFIED_LOCAL_REPOS,
  type ObservatoryClassification,
  type ObservatoryRepo,
} from '../data/projects'

const GITHUB_USERNAME = 'deba710'
const GITHUB_REPOS_ENDPOINT = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=30`
const CACHE_STORAGE_KEY = 'db_build_observatory_cache_v2'
const CACHE_TTL_MS = 10 * 60 * 1000
const ACCENT_PALETTE = ['#d4a373', '#6f8695', '#8da1ad', '#c79263']
const VISITOR_FALLBACK_MESSAGE =
  'Saved repository information is being shown while live GitHub data is temporarily unavailable.'
// Excluded from visitor "Live Deployment" CTAs while behind Vercel SSO login protection.
const PROTECTED_DEMO_HOSTS = new Set(['portfolio-5-jitubh.vercel.app'])

export type ObservatorySource = 'loading' | 'github' | 'fallback' | 'empty'

export interface ObservatoryFeedResult {
  source: Exclude<ObservatorySource, 'loading'>
  repos: ObservatoryRepo[]
  fetchedAt: number
  errorReason: string | null
  rateLimited: boolean
}

interface GitHubRawRepo {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  language: string | null
  topics?: string[]
  stargazers_count?: number
  fork?: boolean
  archived?: boolean
  updated_at?: string | null
  pushed_at?: string | null
  homepage?: string | null
}

function classifyRepo(repo: GitHubRawRepo): ObservatoryClassification {
  const lower = repo.name.toLowerCase()
  const desc = repo.description?.trim() ?? ''

  if (lower.includes('portfolio-ag')) {
    return 'Work in Progress'
  }
  if (desc.length >= 40) {
    return 'Project'
  }
  if (repo.homepage && repo.homepage.trim().length > 0) {
    return 'Experiment'
  }
  return 'Learning Repository'
}

function isSubstantiveForFeature(repo: GitHubRawRepo): boolean {
  const desc = repo.description?.trim() ?? ''
  const hasDeployOrStars =
    Boolean(repo.homepage && repo.homepage.trim().length > 0) ||
    (repo.stargazers_count ?? 0) > 0
  return desc.length >= 30 && hasDeployOrStars
}

export function normalizeGitHubRepos(raw: GitHubRawRepo[]): ObservatoryRepo[] {
  const eligible = raw.filter(
    (repo) =>
      !repo.fork &&
      !repo.archived &&
      repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase()
  )

  // Put strongest real documented project first when present, then newest activity
  const sorted = [...eligible].sort((a, b) => {
    const featDiff =
      Number(isSubstantiveForFeature(b)) - Number(isSubstantiveForFeature(a))
    if (featDiff !== 0) return featDiff
    const tA = new Date(a.pushed_at ?? a.updated_at ?? 0).getTime()
    const tB = new Date(b.pushed_at ?? b.updated_at ?? 0).getTime()
    return tB - tA
  })

  let assignedFeatured = false

  return sorted.slice(0, 6).map((repo, idx) => {
    const canFeature = !assignedFeatured && isSubstantiveForFeature(repo)
    if (canFeature) assignedFeatured = true

    const cleanHomepage = repo.homepage?.trim()
    const cleanDesc = repo.description?.trim()
    let publicHomepageUrl: string | null = null
    if (cleanHomepage && /^https?:\/\//i.test(cleanHomepage)) {
      try {
        const parsed = new URL(cleanHomepage)
        if (!PROTECTED_DEMO_HOSTS.has(parsed.hostname.toLowerCase())) {
          publicHomepageUrl = cleanHomepage
        }
      } catch {
        publicHomepageUrl = null
      }
    }

    return {
      id: String(repo.id || repo.name.toLowerCase()),
      index: String(idx + 1).padStart(2, '0'),
      name: repo.name,
      fullName: repo.full_name,
      htmlUrl: repo.html_url,
      description: cleanDesc && cleanDesc.length > 0 ? cleanDesc : null,
      language: repo.language ?? null,
      topics: Array.isArray(repo.topics) ? repo.topics.filter(Boolean) : [],
      updatedAt: repo.updated_at ?? null,
      pushedAt: repo.pushed_at ?? null,
      homepageUrl: publicHomepageUrl,
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : null,
      classification: classifyRepo(repo),
      isFeatured: canFeature,
      blueprintCode: `REPO // ${String(idx + 1).padStart(2, '0')}`,
      accentTone: ACCENT_PALETTE[idx % ACCENT_PALETTE.length],
    }
  })
}

export function formatRepoUpdatedDate(iso: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function readCachedFeed(): ObservatoryFeedResult | null {
  try {
    const raw = window.sessionStorage.getItem(CACHE_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ObservatoryFeedResult
    if (!parsed || typeof parsed.fetchedAt !== 'number') return null
    if (Date.now() - parsed.fetchedAt > CACHE_TTL_MS) return null
    return parsed
  } catch {
    return null
  }
}

function writeCachedFeed(result: ObservatoryFeedResult): void {
  try {
    window.sessionStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(result))
  } catch {
    // ignore sessionStorage quota / security errors
  }
}

export async function fetchBuildObservatoryRepos(options?: {
  forceRefresh?: boolean
  signal?: AbortSignal
}): Promise<ObservatoryFeedResult> {
  if (!options?.forceRefresh) {
    const cached = readCachedFeed()
    if (cached) return cached
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 8000)

  const forwardAbort = () => controller.abort()
  options?.signal?.addEventListener('abort', forwardAbort, { once: true })

  try {
    const response = await fetch(GITHUB_REPOS_ENDPOINT, {
      headers: {
        Accept: 'application/vnd.github+json',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      const remaining = response.headers.get('x-ratelimit-remaining')
      const resetEpoch = response.headers.get('x-ratelimit-reset')
      const rateLimited =
        response.status === 403 || response.status === 429 || remaining === '0'

      console.warn('[BuildObservatory] Falling back to saved repository snapshot.', {
        status: response.status,
        rateLimited,
        rateLimitRemaining: remaining,
        rateLimitReset: resetEpoch,
      })

      return {
        source: 'fallback',
        repos: VERIFIED_LOCAL_REPOS,
        fetchedAt: Date.now(),
        rateLimited,
        errorReason: VISITOR_FALLBACK_MESSAGE,
      }
    }

    const payload = (await response.json()) as unknown
    if (!Array.isArray(payload)) {
      console.warn(
        '[BuildObservatory] Unexpected GitHub API response shape; using saved repository snapshot.'
      )
      return {
        source: 'fallback',
        repos: VERIFIED_LOCAL_REPOS,
        fetchedAt: Date.now(),
        rateLimited: false,
        errorReason: VISITOR_FALLBACK_MESSAGE,
      }
    }

    const normalized = normalizeGitHubRepos(payload as GitHubRawRepo[])
    const result: ObservatoryFeedResult =
      normalized.length === 0
        ? {
            source: 'empty',
            repos: [],
            fetchedAt: Date.now(),
            rateLimited: false,
            errorReason: null,
          }
        : {
            source: 'github',
            repos: normalized,
            fetchedAt: Date.now(),
            rateLimited: false,
            errorReason: null,
          }

    writeCachedFeed(result)
    return result
  } catch (err) {
    console.warn('[BuildObservatory] Unable to fetch live GitHub feed; using saved snapshot.', {
      error: err instanceof Error ? err.message : 'Unknown error',
    })
    return {
      source: 'fallback',
      repos: VERIFIED_LOCAL_REPOS,
      fetchedAt: Date.now(),
      rateLimited: false,
      errorReason: VISITOR_FALLBACK_MESSAGE,
    }
  } finally {
    window.clearTimeout(timer)
    options?.signal?.removeEventListener('abort', forwardAbort)
  }
}
