export interface FragmentPolygons {
  left: string
  center: string
  right: string
  seamLeftPath: string
  seamRightPath: string
}

/**
 * Distinct asymmetrical torn vertical polygon presets.
 * Adjacent edges share identical vertex coordinates so the three fragments
 * interlock seamlessly before separation begins.
 */
export const FRAGMENT_PRESETS: Record<string, FragmentPolygons> = {
  heroToAbout: {
    left: 'polygon(0% 0%, 28% 0%, 25% 15%, 31% 31%, 24% 48%, 30% 66%, 25% 84%, 27% 100%, 0% 100%)',
    center:
      'polygon(28% 0%, 71% 0%, 68% 14%, 74% 30%, 67% 47%, 73% 65%, 66% 83%, 70% 100%, 27% 100%, 25% 84%, 30% 66%, 24% 48%, 31% 31%, 25% 15%)',
    right:
      'polygon(71% 0%, 100% 0%, 100% 100%, 70% 100%, 66% 83%, 73% 65%, 67% 47%, 74% 30%, 68% 14%)',
    seamLeftPath: 'M 28 0 L 25 15 L 31 31 L 24 48 L 30 66 L 25 84 L 27 100',
    seamRightPath: 'M 71 0 L 68 14 L 74 30 L 67 47 L 73 65 L 66 83 L 70 100',
  },
  aboutToSkills: {
    left: 'polygon(0% 0%, 33% 0%, 29% 18%, 35% 36%, 28% 54%, 34% 73%, 27% 89%, 30% 100%, 0% 100%)',
    center:
      'polygon(33% 0%, 69% 0%, 72% 17%, 66% 35%, 73% 53%, 67% 72%, 71% 88%, 68% 100%, 30% 100%, 27% 89%, 34% 73%, 28% 54%, 35% 36%, 29% 18%)',
    right:
      'polygon(69% 0%, 100% 0%, 100% 100%, 68% 100%, 71% 88%, 67% 72%, 73% 53%, 66% 35%, 72% 17%)',
    seamLeftPath: 'M 33 0 L 29 18 L 35 36 L 28 54 L 34 73 L 27 89 L 30 100',
    seamRightPath: 'M 69 0 L 72 17 L 66 35 L 73 53 L 67 72 L 71 88 L 68 100',
  },
  skillsToProjects: {
    left: 'polygon(0% 0%, 25% 0%, 28% 16%, 22% 33%, 29% 51%, 23% 69%, 27% 86%, 24% 100%, 0% 100%)',
    center:
      'polygon(25% 0%, 73% 0%, 69% 19%, 75% 38%, 68% 56%, 74% 75%, 69% 90%, 72% 100%, 24% 100%, 27% 86%, 23% 69%, 29% 51%, 22% 33%, 28% 16%)',
    right:
      'polygon(73% 0%, 100% 0%, 100% 100%, 72% 100%, 69% 90%, 74% 75%, 68% 56%, 75% 38%, 69% 19%)',
    seamLeftPath: 'M 25 0 L 28 16 L 22 33 L 29 51 L 23 69 L 27 86 L 24 100',
    seamRightPath: 'M 73 0 L 69 19 L 75 38 L 68 56 L 74 75 L 69 90 L 72 100',
  },
  projectsToJourney: {
    left: 'polygon(0% 0%, 31% 0%, 27% 14%, 33% 32%, 26% 50%, 32% 68%, 27% 85%, 29% 100%, 0% 100%)',
    center:
      'polygon(31% 0%, 70% 0%, 74% 16%, 67% 34%, 73% 52%, 68% 70%, 72% 86%, 69% 100%, 29% 100%, 27% 85%, 32% 68%, 26% 50%, 33% 32%, 27% 14%)',
    right:
      'polygon(70% 0%, 100% 0%, 100% 100%, 69% 100%, 72% 86%, 68% 70%, 73% 52%, 67% 34%, 74% 16%)',
    seamLeftPath: 'M 31 0 L 27 14 L 33 32 L 26 50 L 32 68 L 27 85 L 29 100',
    seamRightPath: 'M 70 0 L 74 16 L 67 34 L 73 52 L 68 70 L 72 86 L 69 100',
  },
  journeyToContact: {
    left: 'polygon(0% 0%, 27% 0%, 30% 17%, 24% 35%, 31% 54%, 25% 73%, 29% 88%, 26% 100%, 0% 100%)',
    center:
      'polygon(27% 0%, 72% 0%, 68% 15%, 74% 33%, 67% 52%, 73% 71%, 68% 87%, 71% 100%, 26% 100%, 29% 88%, 25% 73%, 31% 54%, 24% 35%, 30% 17%)',
    right:
      'polygon(72% 0%, 100% 0%, 100% 100%, 71% 100%, 68% 87%, 73% 71%, 67% 52%, 74% 33%, 68% 15%)',
    seamLeftPath: 'M 27 0 L 30 17 L 24 35 L 31 54 L 25 73 L 29 88 L 26 100',
    seamRightPath: 'M 72 0 L 68 15 L 74 33 L 67 52 L 73 71 L 68 87 L 71 100',
  },
}
