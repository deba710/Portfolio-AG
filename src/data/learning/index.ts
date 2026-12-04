import { EXPLORING_GUIDES } from './exploringGuides'
import { JAVA_GUIDE } from './javaGuide'
import type { LearningTopicGuide } from './types'
import { WEB_AND_TOOLS_GUIDES } from './webAndToolsGuides'

export const LEARNING_GUIDES: LearningTopicGuide[] = [
  JAVA_GUIDE,
  ...WEB_AND_TOOLS_GUIDES,
  ...EXPLORING_GUIDES,
]

export const LEARNING_GUIDE_BY_SLUG: Record<string, LearningTopicGuide> = Object.fromEntries(
  LEARNING_GUIDES.map((guide) => [guide.slug, guide])
)

export function getLearningNeighbors(slug: string): {
  prev: LearningTopicGuide | null
  next: LearningTopicGuide | null
} {
  const index = LEARNING_GUIDES.findIndex((g) => g.slug === slug)
  if (index === -1) return { prev: null, next: null }
  return {
    prev: index > 0 ? LEARNING_GUIDES[index - 1] : null,
    next: index < LEARNING_GUIDES.length - 1 ? LEARNING_GUIDES[index + 1] : null,
  }
}
