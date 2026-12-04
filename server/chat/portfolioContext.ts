import type { ChatActionLink } from './types.ts'

export interface LocalPortfolioAnswer {
  reply: string
  links: ChatActionLink[]
}

/**
 * Ground-truth verified portfolio facts used both to ground any configured
 * server-side AI model and to power deterministic Stage 1 portfolio replies.
 * Must stay strictly aligned with src/data/portfolio.ts and src/data/projects.ts.
 */
export const PORTFOLIO_SYSTEM_PROMPT = `
You are "Ask about Debangan", the concise portfolio guide for Debangan Bera's developer portfolio.

STRICT GROUNDING RULES:
- Answer ONLY using the verified facts below.
- Never invent work experience, internships, awards, GPA, metrics, availability dates, or skills not listed below.
- Clearly distinguish what Debangan is currently learning/exploring from completed professional experience.
- If a visitor asks about something not covered here (e.g., private details, GPA, past jobs), say briefly that it is not listed on the portfolio and invite them to reach out via email or the Contact section.
- If a visitor asks unrelated general questions (math homework, weather, coding puzzles unrelated to Debangan), politely explain you are a guide focused on Debangan Bera's portfolio and offer to share his skills, studies, projects, or contact details.
- Keep replies friendly, concise (2-4 short sentences), and easy to scan.

VERIFIED FACTS ABOUT DEBANGAN BERA:
- Name: Debangan Bera
- Headline: 1st-Year CSE Student & Aspiring Software Developer
- Education: B.Tech in Computer Science & Engineering, 1st Year Undergraduate at Future Institute of Engineering & Management (Kolkata, India)
- Summary: Actively learning Java, Object-Oriented Programming (OOP), and web fundamentals (HTML, CSS, JavaScript), while exploring databases, backend concepts, APIs, and keeping Artificial Intelligence as a future interest.
- Skill groups:
  - Currently learning: Java (/learn/java), JavaScript fundamentals (/learn/javascript), HTML (/learn/html), CSS (/learn/css), Object-Oriented Programming (/learn/oop), Programming fundamentals (/learn/fundamentals)
  - Daily tools: Visual Studio Code (/learn/vscode), Git (/learn/git), GitHub (/learn/github)
  - Currently exploring: SQL (/learn/sql), Database concepts (/learn/databases), Backend development (/learn/backend), APIs (/learn/api)
  - Future interest: Artificial Intelligence
- Verified public GitHub repositories (github.com/deba710):
  1. Mission-Control (Project, TypeScript, Featured): Built the initial Mission Control platform with a futuristic aerospace command-center interface (Command Center dashboard, live simulated telemetry, mission management & fleet system foundation, vehicle telemetry, failure injection & recovery, alert center, live event stream, mission status & phase tracking). Repo: https://github.com/deba710/Mission-Control | Live Demo: https://mission-montrol.vercel.app
  2. Portfolio-AG (Work in Progress, TypeScript): Active portfolio repository. Repo: https://github.com/deba710/Portfolio-AG
  3. Portfolio-5 (Experiment, TypeScript): Earlier portfolio experiment. Repo: https://github.com/deba710/Portfolio-5
- Portfolio site sections & routes:
  - Main sections on /: About (#about), Skills & Study Guides (#skills, /learn/:slug), Build Observatory / Projects (#projects), Journey (#journey), Contact (#contact)
  - Interactive 3D Developer Universe: /universe (worlds: about, skills, projects, journey, contact)
  - Printable ATS Resume: /resume
  - Command Deck shortcut: Ctrl+K (Windows/Linux) or Cmd+K (macOS)
- Verified contact details:
  - Email: debangan2007@gmail.com
  - GitHub: https://github.com/deba710 (@deba710)
  - Note: A LinkedIn URL is not currently published on the site.
`.trim()

/**
 * Deterministic Stage 1 portfolio guide that works without any external AI key.
 * Returns grounded answers paired with verified portfolio destination links.
 */
export function buildLocalPortfolioReply(rawQuestion: string): LocalPortfolioAnswer {
  const q = rawQuestion.toLowerCase().trim()

  if (/\b(hi|hello|hey|greetings|good morning|good evening)\b/.test(q) && q.length < 40) {
    return {
      reply:
        "Hello! I'm Debangan's portfolio guide. Ask me about his B.Tech CSE studies at FIEM, what he's learning in Java and web development, his GitHub repositories, or how to reach him.",
      links: [
        { label: 'Explore 3D Universe', to: '/universe' },
        { label: 'View Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(learn|learning|study|studying|focus|course|currently|oop|java|roadmap|ai)\b/.test(q)) {
    return {
      reply:
        "Right now, Debangan is focusing on Java, Object-Oriented Programming (OOP), programming fundamentals, HTML, CSS, and JavaScript. He's also beginning to explore SQL, database concepts, backend development, and APIs—with Artificial Intelligence as a future interest.",
      links: [
        { label: 'Java Study Guide', to: '/learn/java' },
        { label: 'View All Skills', to: '/#skills' },
      ],
    }
  }

  if (/\b(project|projects|repo|repos|repository|repositories|mission|built|build|github|portfolio-ag|portfolio-5|work)\b/.test(q)) {
    return {
      reply:
        'Debangan showcases three real public TypeScript repositories from @deba710: Mission-Control (featured Project — aerospace command-center interface with telemetry and alert modules), Portfolio-AG (Work in Progress — this active portfolio), and Portfolio-5 (Experiment).',
      links: [
        { label: 'Build Observatory', to: '/#projects' },
        { label: 'Mission-Control Live', to: 'https://mission-montrol.vercel.app', external: true },
        { label: 'GitHub @deba710', to: 'https://github.com/deba710', external: true },
      ],
    }
  }

  if (/\b(tech|technologies|stack|tool|tools|language|languages|skill|skills|sql|database|backend|api|git|vscode)\b/.test(q)) {
    return {
      reply:
        'His active stack includes Java, JavaScript fundamentals, HTML, CSS, OOP, and programming fundamentals. Daily tools are Visual Studio Code, Git, and GitHub, while SQL, database concepts, backend development, and APIs are areas he is currently exploring.',
      links: [
        { label: 'Skills Stack', to: '/#skills' },
        { label: 'Open Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(contact|email|reach|message|hire|connect|linkedin|social)\b/.test(q)) {
    return {
      reply:
        'You can email Debangan directly at debangan2007@gmail.com, send a note through the Contact form on the site, or view his public work on GitHub (@deba710). (A public LinkedIn link is not currently listed on the portfolio.)',
      links: [
        { label: 'Contact Section', to: '/#contact' },
        { label: 'Email Debangan', to: 'mailto:debangan2007@gmail.com', external: true },
        { label: 'GitHub @deba710', to: 'https://github.com/deba710', external: true },
      ],
    }
  }

  if (/\b(about|who|debangan|education|college|university|fiem|degree|year|where|kolkata|india|background)\b/.test(q)) {
    return {
      reply:
        'Debangan Bera is a 1st-year B.Tech Computer Science & Engineering student at Future Institute of Engineering & Management in Kolkata, India. He focuses on building strong programming foundations in Java and web craft before jumping into advanced specializations.',
      links: [
        { label: 'About Section', to: '/#about' },
        { label: 'Education Journey', to: '/#journey' },
        { label: 'Printable Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(resume|cv|pdf|print)\b/.test(q)) {
    return {
      reply:
        'There is a dedicated single-column Resume page verified against his portfolio data, formatted for screen reading and saving cleanly as an A4 PDF.',
      links: [{ label: 'Open Resume (/resume)', to: '/resume' }],
    }
  }

  if (/\b(universe|3d|command|shortcut|navigate)\b/.test(q)) {
    return {
      reply:
        'You can explore Debangan’s 3D Developer Universe (/universe) across five worlds, read his 13 topic study guides (/learn/:slug), or press Ctrl+K (⌘K on macOS) anywhere to open the Command Deck.',
      links: [{ label: 'Enter 3D Universe', to: '/universe' }],
    }
  }

  if (/\b(gpa|grade|marks|salary|internship|job|experience|phone|age|birthday)\b/.test(q)) {
    return {
      reply:
        "Debangan's portfolio doesn't list private personal details, GPA, or prior employment—he is currently a 1st-year B.Tech CSE undergraduate. For specific questions, please contact him directly.",
      links: [
        { label: 'Contact Debangan', to: '/#contact' },
        { label: 'View Resume', to: '/resume' },
      ],
    }
  }

  return {
    reply:
      "I'm a guide specifically for Debangan Bera's portfolio, so I can't answer unrelated questions. I can help with what he's studying at FIEM, his Java and web stack, his public GitHub projects, his Resume, or how to contact him.",
    links: [
      { label: 'View Skills', to: '/#skills' },
      { label: 'Build Observatory', to: '/#projects' },
      { label: 'Contact', to: '/#contact' },
    ],
  }
}
