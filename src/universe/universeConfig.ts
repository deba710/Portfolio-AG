import type { SkillItem } from '../data/portfolio'
import { JOURNEY_MILESTONES, SKILLS } from '../data/portfolio'

export type UniverseWorldId =
  | 'overview'
  | 'about'
  | 'skills'
  | 'projects'
  | 'journey'
  | 'contact'

export interface UniverseDestinationSpec {
  id: Exclude<UniverseWorldId, 'overview'>
  index: string
  label: string
  subtitle: string
  position: [number, number, number]
  cameraPosition: [number, number, number]
  cameraTarget: [number, number, number]
  accentHex: number
  accentCss: string
}

export const OVERVIEW_CAMERA = {
  position: [0, 7.2, 27.5] as [number, number, number],
  target: [0, 0.2, -1] as [number, number, number],
}

export const UNIVERSE_DESTINATIONS: UniverseDestinationSpec[] = [
  {
    id: 'about',
    index: '01',
    label: 'About',
    subtitle: 'Identity & Principles',
    position: [-12.5, 2.2, -4.5],
    cameraPosition: [-7.2, 3.0, 2.8],
    cameraTarget: [-12.0, 2.2, -4.5],
    accentHex: 0xd4a373,
    accentCss: '#d4a373',
  },
  {
    id: 'skills',
    index: '02',
    label: 'Skills',
    subtitle: '13-Node Constellation',
    position: [12.5, 2.8, -3.5],
    cameraPosition: [7.6, 3.8, 5.2],
    cameraTarget: [12.2, 2.8, -3.5],
    accentHex: 0xe9c49a,
    accentCss: '#e9c49a',
  },
  {
    id: 'projects',
    index: '03',
    label: 'Projects',
    subtitle: 'Build Observatory',
    position: [-10.0, -2.2, 9.2],
    cameraPosition: [-5.6, -0.8, 16.5],
    cameraTarget: [-9.8, -2.1, 9.2],
    accentHex: 0x6f8695,
    accentCss: '#6f8695',
  },
  {
    id: 'journey',
    index: '04',
    label: 'Journey',
    subtitle: `${JOURNEY_MILESTONES.length} Orbital Milestones`,
    position: [10.2, -2.0, 9.0],
    cameraPosition: [6.0, -0.4, 16.8],
    cameraTarget: [10.0, -2.0, 9.0],
    accentHex: 0xc79263,
    accentCss: '#c79263',
  },
  {
    id: 'contact',
    index: '05',
    label: 'Contact',
    subtitle: 'Connection Gateway',
    position: [3.2, 5.4, -14.8],
    cameraPosition: [2.6, 5.8, -7.0],
    cameraTarget: [3.2, 5.4, -14.8],
    accentHex: 0x8da1ad,
    accentCss: '#8da1ad',
  },
]

export function getDestinationById(
  id: UniverseWorldId
): UniverseDestinationSpec | undefined {
  if (id === 'overview') return undefined
  return UNIVERSE_DESTINATIONS.find((d) => d.id === id)
}

export interface SkillNodeLayout {
  skill: SkillItem
  localPosition: [number, number, number]
}

/**
 * Computes deterministic spherical-cluster coordinates around World 02's center
 * grouped by actual skill categories so every technology forms an intentional constellation.
 */
export function buildSkillConstellationNodes(): SkillNodeLayout[] {
  const categoryCenters: Record<SkillItem['category'], [number, number, number]> = {
    Programming: [-1.4, 1.35, 0.5],
    'Web development': [1.65, 1.0, -0.5],
    'Computer science': [-1.5, -1.15, 0.9],
    Tools: [0.35, -1.55, -0.9],
    'Currently exploring': [1.55, -0.55, 1.15],
  }

  const perCategoryCount: Record<string, number> = {}

  return SKILLS.map((skill) => {
    const idx = perCategoryCount[skill.category] ?? 0
    perCategoryCount[skill.category] = idx + 1

    const [cx, cy, cz] = categoryCenters[skill.category]
    const angle = idx * 2.15 + 0.4
    const r = 0.78 + (idx % 2) * 0.28

    return {
      skill,
      localPosition: [
        cx + Math.cos(angle) * r,
        cy + Math.sin(angle * 1.15) * 0.52,
        cz + Math.sin(angle) * r * 0.72,
      ],
    }
  })
}

/**
 * Deterministic 3D positions along Journey's sweeping equatorial orbital arc.
 */
export function buildJourneyNodeLocalPositions(count: number): [number, number, number][] {
  const result: [number, number, number][] = []
  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1)
    const angle = -Math.PI * 0.58 + t * (Math.PI * 1.16)
    const radius = 2.65
    result.push([
      Math.cos(angle) * radius,
      (t - 0.5) * 1.4,
      Math.sin(angle) * radius * 0.7,
    ])
  }
  return result
}
