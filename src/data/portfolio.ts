import profilePortrait from '../assets/profile.png'

/**
 * Single source of truth for Debangan Bera's portfolio content.
 * Clearly marked placeholder fields can be edited directly here as projects,
 * portrait photography, and social URLs evolve.
 */

export interface NavChapter {
  id: string
  index: string
  label: string
}

export const NAV_CHAPTERS: NavChapter[] = [
  { id: 'hero', index: '01', label: 'Prologue' },
  { id: 'about', index: '02', label: 'About' },
  { id: 'skills', index: '03', label: 'Skills' },
  { id: 'projects', index: '04', label: 'Projects' },
  { id: 'journey', index: '05', label: 'Journey' },
  { id: 'contact', index: '06', label: 'Contact' },
]

export type SkillCategory =
  | 'Programming'
  | 'Web development'
  | 'Computer science'
  | 'Tools'
  | 'Currently exploring'

export interface SkillItem {
  id: string
  slug: string
  route: string
  code: string
  name: string
  category: SkillCategory
  focusLabel: string
  summary: string
  connections: string[]
}

export interface ProjectSlot {
  id: string
  index: string
  domain: string
  title: string
  isPlaceholder: boolean
  placeholderNote: string
  description: string
  technologies: string[]
  githubUrl: string
  demoUrl: string | null
  accentTone: string
  blueprintCode: string
}

export interface JourneyMilestone {
  id: string
  period: string
  tag: string
  title: string
  subtitle: string
  description: string
  highlights: string[]
  isEditableSlot?: boolean
}

export const PROFILE = {
  name: 'DEBANGAN BERA',
  firstName: 'DEBANGAN',
  lastName: 'BERA',
  monogram: 'DB.',
  role: '1st-Year CSE Student & Aspiring Software Developer',
  tagline:
    'Learning software fundamentals, Java programming, and web craft—one honest build at a time.',
  intro:
    'First-year B.Tech Computer Science and Engineering student at Future Institute of Engineering & Management. Actively learning Java, OOP, and web fundamentals while exploring databases, backend concepts, and AI as a future interest.',
  education: {
    degree: 'B.Tech in Computer Science & Engineering',
    year: '1st Year Undergraduate',
    institution: 'Future Institute of Engineering & Management',
    location: 'Kolkata, India',
  },
  interests: [
    'Software Development',
    'Java Programming',
    'Web Development',
    'Backend Development',
    'Databases & SQL',
    'Artificial Intelligence (Future Interest)',
  ],
  portrait: {
    imageUrl: profilePortrait as string | null,
    alt: 'Portrait of Debangan Bera',
    placeholderHint: 'PORTRAIT_01.RAW // DEBANGAN BERA',
  },
  links: {
    email: 'debangan2007@gmail.com',
    github: 'https://github.com/deba710',
    githubHandle: '@deba710',
    // Editable LinkedIn URL placeholder — replace with your exact LinkedIn profile URL.
    linkedin: 'https://www.linkedin.com/in/your-linkedin-profile',
    linkedinIsPlaceholder: true,
    linkedinLabel: 'linkedin.com/in/your-linkedin-profile (Editable)',
  },
} as const

export const ABOUT_PILLARS = [
  {
    code: '01 / CORE',
    title: 'Java & Object-Oriented Thinking',
    body: 'Building solid programming foundations with Java, classes, interfaces, and problem solving—learning how clean structure makes software maintainable.',
  },
  {
    code: '02 / WEB CRAFT',
    title: 'Web Fundamentals & Interactivity',
    body: 'Practicing semantic HTML, modern CSS layouts, and JavaScript fundamentals to bring clear, responsive interfaces to life on the web.',
  },
  {
    code: '03 / CURIOSITY',
    title: 'Databases, Backends & Future AI',
    body: 'Beginning to explore SQL fundamentals, how APIs and servers work behind the scenes, and keeping Artificial Intelligence on my roadmap to study next.',
  },
]

export const SKILL_CATEGORIES = [
  'All',
  'Programming',
  'Web development',
  'Computer science',
  'Tools',
  'Currently exploring',
] as const

export type SkillCategoryFilter = (typeof SKILL_CATEGORIES)[number]

export const SKILLS: SkillItem[] = [
  {
    id: 'java',
    slug: 'java',
    route: '/learn/java',
    code: 'PRG-01',
    name: 'Java',
    category: 'Programming',
    focusLabel: 'Currently Learning',
    summary:
      'Practising syntax, control flow, arrays, methods, and structured problem solving as my primary language.',
    connections: ['OOP', 'Fundamentals'],
  },
  {
    id: 'js-fundamentals',
    slug: 'javascript',
    route: '/learn/javascript',
    code: 'PRG-02',
    name: 'JavaScript fundamentals',
    category: 'Programming',
    focusLabel: 'Currently Learning',
    summary:
      'Learning DOM interaction, event handling, functions, and browser logic alongside HTML and CSS.',
    connections: ['HTML', 'CSS'],
  },
  {
    id: 'html',
    slug: 'html',
    route: '/learn/html',
    code: 'WEB-01',
    name: 'HTML',
    category: 'Web development',
    focusLabel: 'Currently Learning',
    summary:
      'Writing semantic, accessible document structure with landmarks, forms, and clean markup.',
    connections: ['CSS', 'JavaScript'],
  },
  {
    id: 'css',
    slug: 'css',
    route: '/learn/css',
    code: 'WEB-02',
    name: 'CSS',
    category: 'Web development',
    focusLabel: 'Currently Learning',
    summary:
      'Building responsive layouts with Flexbox, CSS Grid, fluid sizing, and subtle transitions.',
    connections: ['HTML', 'Responsive UI'],
  },
  {
    id: 'oop',
    slug: 'oop',
    route: '/learn/oop',
    code: 'CS-01',
    name: 'Object-Oriented Programming',
    category: 'Computer science',
    focusLabel: 'Currently Learning',
    summary:
      'Understanding classes, constructors, encapsulation, and modular abstractions in Java.',
    connections: ['Java', 'Clean Structure'],
  },
  {
    id: 'prog-fundamentals',
    slug: 'fundamentals',
    route: '/learn/fundamentals',
    code: 'CS-02',
    name: 'Programming fundamentals',
    category: 'Computer science',
    focusLabel: 'Currently Learning',
    summary:
      'Sharpening dry-run tracing, loops, conditional branching, functions, and step-by-step decomposition.',
    connections: ['Java', 'Problem Solving'],
  },
  {
    id: 'vscode',
    slug: 'vscode',
    route: '/learn/vscode',
    code: 'TLS-01',
    name: 'Visual Studio Code',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    summary:
      'Primary code editor for writing, navigating, and debugging Java and web exercises.',
    connections: ['Git', 'Terminal'],
  },
  {
    id: 'git',
    slug: 'git',
    route: '/learn/git',
    code: 'TLS-02',
    name: 'Git',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    summary:
      'Tracking snapshots, inspecting diffs, and maintaining clean commit history on branches.',
    connections: ['GitHub', 'VS Code'],
  },
  {
    id: 'github',
    slug: 'github',
    route: '/learn/github',
    code: 'TLS-03',
    name: 'GitHub',
    category: 'Tools',
    focusLabel: 'Daily Tool',
    summary:
      'Hosting learning repositories, READMEs, and tracking progress publicly at @deba710.',
    connections: ['Git', 'Projects'],
  },
  {
    id: 'sql-fundamentals',
    slug: 'sql',
    route: '/learn/sql',
    code: 'EXP-01',
    name: 'SQL',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    summary:
      'Learning SELECT, WHERE, sorting, and how structured queries retrieve information from tables.',
    connections: ['Database concepts', 'Backend'],
  },
  {
    id: 'database-concepts',
    slug: 'databases',
    route: '/learn/databases',
    code: 'EXP-02',
    name: 'Database concepts',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    summary:
      'Understanding tables, primary/foreign keys, and durable persistence beyond memory.',
    connections: ['SQL', 'Backend'],
  },
  {
    id: 'backend-dev',
    slug: 'backend',
    route: '/learn/backend',
    code: 'EXP-03',
    name: 'Backend development',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    summary:
      'Studying how servers validate requests, protect secrets, and coordinate business logic.',
    connections: ['APIs', 'Databases'],
  },
  {
    id: 'api-fundamentals',
    slug: 'api',
    route: '/learn/api',
    code: 'EXP-04',
    name: 'APIs',
    category: 'Currently exploring',
    focusLabel: 'Exploring',
    summary:
      'Learning HTTP methods, status codes, and JSON request/response contracts.',
    connections: ['Backend', 'JavaScript'],
  },
]

export const PROJECT_SLOTS: ProjectSlot[] = [
  {
    id: 'slot-java-oop',
    index: '01',
    domain: 'JAVA & OOP PRACTICE // EDITABLE SLOT',
    title: 'Java Console & OOP Project [Placeholder]',
    isPlaceholder: true,
    placeholderNote: 'Replace title, visual preview & GitHub repo URL in src/data/portfolio.ts',
    description:
      'An editable showcase slot reserved for an upcoming Java and Object-Oriented Programming project—practicing clean class hierarchies, input handling, and core problem solving.',
    technologies: ['Java', 'OOP', 'Git', 'VS Code'],
    githubUrl: 'https://github.com/deba710',
    demoUrl: null,
    accentTone: '#d4a373',
    blueprintCode: 'JAVA // SLOT-01',
  },
  {
    id: 'slot-web-fundamentals',
    index: '02',
    domain: 'WEB FUNDAMENTALS // EDITABLE SLOT',
    title: 'Interactive Web Build [Placeholder]',
    isPlaceholder: true,
    placeholderNote: 'Replace with your HTML, CSS, and JavaScript project link',
    description:
      'Reserved showcase slot for a responsive web project built while mastering semantic HTML, modern CSS layouts, and JavaScript DOM interactivity.',
    technologies: ['HTML', 'CSS', 'JavaScript', 'GitHub'],
    githubUrl: 'https://github.com/deba710',
    demoUrl: null,
    accentTone: '#6f8695',
    blueprintCode: 'WEB // SLOT-02',
  },
  {
    id: 'slot-sql-backend',
    index: '03',
    domain: 'SQL & BACKEND STUDY // EDITABLE SLOT',
    title: 'Database & API Learning Project [Placeholder]',
    isPlaceholder: true,
    placeholderNote: 'Insert repository and notes once your first backend/SQL build is ready',
    description:
      'Dedicated space for an exploratory project connecting basic frontend forms with backend request handling, API fundamentals, and structured SQL data concepts.',
    technologies: ['SQL Fundamentals', 'APIs', 'Backend Basics', 'Git'],
    githubUrl: 'https://github.com/deba710',
    demoUrl: null,
    accentTone: '#c79263',
    blueprintCode: 'SQL // SLOT-03',
  },
  {
    id: 'slot-experiment-lab',
    index: '04',
    domain: 'LEARNING SANDBOX // EDITABLE SLOT',
    title: 'First-Year Engineering Lab [Placeholder]',
    isPlaceholder: true,
    placeholderNote: 'Swap with your upcoming hackathon prototype or coursework build',
    description:
      'An open showcase slot for a small, authentic 1st-year experiment—documenting what I tried, what broke, and what I learned along the way.',
    technologies: ['Java', 'JavaScript', 'VS Code', 'GitHub'],
    githubUrl: 'https://github.com/deba710',
    demoUrl: null,
    accentTone: '#8da1ad',
    blueprintCode: 'LAB // SLOT-04',
  },
]

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: 'fiem-btech',
    period: 'PRESENT // YEAR 01',
    tag: 'EDUCATION',
    title: 'B.Tech in Computer Science & Engineering',
    subtitle: 'Future Institute of Engineering & Management',
    description:
      'Started my undergraduate engineering studies in Computer Science, building core habits in programming logic, mathematics, and collaborative learning.',
    highlights: ['B.Tech CSE — 1st Year', 'FIEM', 'Core Foundations'],
  },
  {
    id: 'java-oop-learning',
    period: 'CURRENTLY LEARNING',
    tag: 'PROGRAMMING',
    title: 'Java & Object-Oriented Programming',
    subtitle: 'Structured Code & Problem Solving',
    description:
      'Spending focused study time learning Java from the ground up—practicing loops, methods, classes, and OOP concepts to think clearly about software structure.',
    highlights: ['Java', 'OOP Concepts', 'Problem Solving'],
  },
  {
    id: 'web-foundations',
    period: 'CURRENTLY LEARNING',
    tag: 'WEB DEVELOPMENT',
    title: 'HTML, CSS & JavaScript Fundamentals',
    subtitle: 'Crafting Clear Interfaces',
    description:
      'Practicing semantic HTML, responsive CSS styling, and JavaScript fundamentals alongside Git, GitHub, and VS Code for everyday development workflow.',
    highlights: ['HTML & CSS', 'JavaScript Basics', 'Git & GitHub'],
  },
  {
    id: 'backend-sql-roadmap',
    period: 'EXPLORING NEXT',
    tag: 'SYSTEMS & DATA',
    title: 'Databases, SQL, Backends & Future AI',
    subtitle: 'Expanding Beyond the Browser',
    description:
      'Exploring how APIs, backend logic, and SQL databases work together—while keeping Artificial Intelligence as a long-term learning interest as my math and coding grow.',
    highlights: ['SQL Fundamentals', 'API & Backend Concepts', 'AI (Future Interest)'],
  },
  {
    id: 'upcoming-milestones',
    period: 'UPCOMING // EDITABLE',
    tag: 'MILESTONES & HACKATHONS',
    title: 'Hackathons, Builds & Reflections [Editable Slot]',
    subtitle: 'Room for Upcoming Student Milestones',
    description:
      'An editable timeline chapter reserved for upcoming college hackathons, first shipped repositories on GitHub (@deba710), and real milestones I earn ahead.',
    highlights: ['Editable Slot', 'GitHub @deba710', 'Active Learning'],
    isEditableSlot: true,
  },
]
