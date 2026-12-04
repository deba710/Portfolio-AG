export type ObservatoryClassification =
  | 'Project'
  | 'Work in Progress'
  | 'Experiment'
  | 'Learning Repository'

export interface ObservatoryRepo {
  id: string
  index: string
  name: string
  fullName: string
  htmlUrl: string
  description: string | null
  language: string | null
  topics: string[]
  updatedAt: string | null
  pushedAt: string | null
  homepageUrl: string | null
  /** Present ONLY when fetched live from the GitHub API; null in local fallback. */
  stars: number | null
  classification: ObservatoryClassification
  isFeatured: boolean
  blueprintCode: string
  accentTone: string
}

/**
 * Verified local repository snapshot of deba710's public repositories
 * inspected directly from github.com/deba710 and this workspace's git remote.
 * Used strictly as an offline/rate-limited fallback with stars set to null.
 */
export const VERIFIED_LOCAL_REPOS: ObservatoryRepo[] = [
  {
    id: 'mission-control',
    index: '01',
    name: 'Mission-Control',
    fullName: 'deba710/Mission-Control',
    htmlUrl: 'https://github.com/deba710/Mission-Control',
    description:
      'Built the initial Mission Control platform with a futuristic aerospace command-center interface. Included: - Command Center dashboard - Live simulated telemetry - Mission management foundation - Vehicle/fleet system foundation - Vehicle telemetry - Failure injection and recovery - Alert Center - Live Event Stream - Mission status and phase trackin',
    language: 'TypeScript',
    topics: [],
    updatedAt: '2026-09-18T08:23:56Z',
    pushedAt: '2026-09-16T21:08:22Z',
    homepageUrl: 'https://mission-montrol.vercel.app',
    stars: null,
    classification: 'Project',
    isFeatured: true,
    blueprintCode: 'REPO // 01',
    accentTone: '#d4a373',
  },
  {
    id: 'portfolio-ag',
    index: '02',
    name: 'Portfolio-AG',
    fullName: 'deba710/Portfolio-AG',
    htmlUrl: 'https://github.com/deba710/Portfolio-AG',
    description: null,
    language: 'TypeScript',
    topics: [],
    updatedAt: '2026-12-04T15:41:22Z',
    pushedAt: '2026-12-04T15:41:17Z',
    homepageUrl: null,
    stars: null,
    classification: 'Work in Progress',
    isFeatured: false,
    blueprintCode: 'REPO // 02',
    accentTone: '#6f8695',
  },
  {
    id: 'portfolio-5',
    index: '03',
    name: 'Portfolio-5',
    fullName: 'deba710/Portfolio-5',
    htmlUrl: 'https://github.com/deba710/Portfolio-5',
    description: 'Portfolio',
    language: 'TypeScript',
    topics: [],
    updatedAt: '2026-08-31T23:48:18Z',
    pushedAt: '2026-08-31T23:48:13Z',
    // portfolio-5-jitubh.vercel.app redirects to Vercel SSO login (Deployment Protection);
    // keep the public repository link without sending visitors to a login gate.
    homepageUrl: null,
    stars: null,
    classification: 'Experiment',
    isFeatured: false,
    blueprintCode: 'REPO // 03',
    accentTone: '#8da1ad',
  },
]
