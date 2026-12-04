import type { SkillCategory } from '../portfolio'

export type TopicProgressStatus = 'learned' | 'practising' | 'next'

export interface CodeLineExplanation {
  lines: string
  note: string
}

export interface LearningCodeExample {
  title: string
  filename: string
  language: string
  code: string
  lineByLine: CodeLineExplanation[]
  expectedOutput: string
}

export interface ComparisonCard {
  label: string
  badge?: string
  description: string
}

export interface LearningSubSection {
  id: string
  index: string
  title: string
  status: TopicProgressStatus
  summary: string
  paragraphs: string[]
  keyPoints?: string[]
  comparisonCards?: ComparisonCard[]
  codeExamples?: LearningCodeExample[]
}

export interface LearningTopicGuide {
  slug: string
  skillId: string
  code: string
  title: string
  subtitle: string
  category: SkillCategory
  focusLabel: string
  intro: string
  whatIHaveLearned: string[]
  currentlyPractising: string[]
  whatIWillLearnNext: string[]
  sections: LearningSubSection[]
}
