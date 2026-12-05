import { PROFILE, SKILLS } from '../data/portfolio'
import { VERIFIED_LOCAL_REPOS, type ObservatoryRepo } from '../data/projects'

export type ChatRole = 'user' | 'assistant'

export interface ChatActionLink {
  label: string
  to: string
  external?: boolean
}

export interface ChatHistoryTurn {
  role: ChatRole
  content: string
}

export interface ChatClientResponse {
  ok: boolean
  mode: 'ai' | 'local' | 'error'
  provider?: string
  model?: string
  code?: string
  reply: string
  links?: ChatActionLink[]
}

export const CHAT_MAX_CHARS = 500
const CHAT_ENDPOINT = import.meta.env.VITE_CHAT_ENDPOINT || '/api/chat'

const FIRST_NAME =
  PROFILE.firstName.charAt(0).toUpperCase() + PROFILE.firstName.slice(1).toLowerCase()
const FULL_NAME = `${FIRST_NAME} ${
  PROFILE.lastName.charAt(0).toUpperCase() + PROFILE.lastName.slice(1).toLowerCase()
}`

/**
 * Deterministic Stage 1 portfolio guide grounded strictly in verified portfolio data.
 * Never invents work experience, metrics, or links, and labels itself as local mode.
 */
export function buildGroundedLocalAnswer(
  rawQuestion: string,
  repos: ObservatoryRepo[] = VERIFIED_LOCAL_REPOS
): Pick<ChatClientResponse, 'reply' | 'links'> {
  const q = rawQuestion.toLowerCase().trim()

  if (/\b(hi|hello|hey|greetings|good morning|good evening)\b/.test(q) && q.length < 40) {
    return {
      reply: `Hello! I'm the portfolio guide for ${FULL_NAME}. Ask me about his B.Tech CSE studies at ${PROFILE.education.institution}, what he's learning in Java and web development, his GitHub repositories, or how to reach him.`,
      links: [
        { label: 'Explore 3D Universe', to: '/universe' },
        { label: 'View Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(learn|learning|study|studying|focus|course|currently|oop|java|roadmap|ai)\b/.test(q)) {
    const learningNames = SKILLS.filter((s) => s.focusLabel === 'Currently Learning').map(
      (s) => s.name
    )
    const exploringNames = SKILLS.filter((s) => s.focusLabel === 'Exploring').map((s) => s.name)
    return {
      reply: `Right now, ${FIRST_NAME} is focusing on ${learningNames.join(', ')}. He is also exploring ${exploringNames.join(', ')}, with Artificial Intelligence as a future interest.`,
      links: [
        { label: 'Java Study Guide', to: '/learn/java' },
        { label: 'Skills Stack', to: '/#skills' },
      ],
    }
  }

  if (/\b(project|projects|repo|repos|repository|repositories|mission|built|build|github|portfolio-ag|portfolio-5|work)\b/.test(q)) {
    if (repos.length === 0) {
      return {
        reply: `No qualifying public repositories are currently listed in the Build Observatory feed for ${PROFILE.links.githubHandle}. New builds will appear on GitHub as they are published.`,
        links: [{ label: `GitHub ${PROFILE.links.githubHandle}`, to: PROFILE.links.github, external: true }],
      }
    }

    const repoList = repos
      .map((r) => `${r.name} (${r.classification}${r.language ? `, ${r.language}` : ''})`)
      .join(', ')
    const featured = repos.find((r) => r.isFeatured)
    return {
      reply: `${FIRST_NAME} showcases ${repos.length} public repositories from ${PROFILE.links.githubHandle}: ${repoList}.`,
      links: [
        { label: 'Build Observatory', to: '/#projects' },
        ...(featured?.homepageUrl
          ? [{ label: `${featured.name} Live`, to: featured.homepageUrl, external: true }]
          : []),
        { label: `GitHub ${PROFILE.links.githubHandle}`, to: PROFILE.links.github, external: true },
      ],
    }
  }

  if (/\b(tech|technologies|stack|tool|tools|language|languages|skill|skills|sql|database|backend|api|git|vscode)\b/.test(q)) {
    const learningNames = SKILLS.filter((s) => s.focusLabel === 'Currently Learning').map(
      (s) => s.name
    )
    const toolNames = SKILLS.filter((s) => s.focusLabel === 'Daily Tool').map((s) => s.name)
    const exploringNames = SKILLS.filter((s) => s.focusLabel === 'Exploring').map((s) => s.name)
    return {
      reply: `Currently learning: ${learningNames.join(', ')}. Daily tools: ${toolNames.join(', ')}. Exploring: ${exploringNames.join(', ')}.`,
      links: [
        { label: 'Skills Stack', to: '/#skills' },
        { label: 'View Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(contact|email|reach|message|hire|connect|linkedin|social)\b/.test(q)) {
    return {
      reply: `You can email ${FIRST_NAME} directly at ${PROFILE.links.email}, send a note via the Contact form, or check his public repositories on GitHub (${PROFILE.links.githubHandle}).${
        PROFILE.links.linkedinIsPlaceholder
          ? ' A public LinkedIn URL is not currently listed.'
          : ''
      }`,
      links: [
        { label: 'Contact Section', to: '/#contact' },
        { label: `Email ${FIRST_NAME}`, to: `mailto:${PROFILE.links.email}`, external: true },
        { label: `GitHub ${PROFILE.links.githubHandle}`, to: PROFILE.links.github, external: true },
      ],
    }
  }

  if (/\b(about|who|debangan|education|college|university|fiem|degree|year|where|kolkata|india|background)\b/.test(q)) {
    return {
      reply: `${FULL_NAME} is a ${PROFILE.education.year} in ${PROFILE.education.degree} at ${PROFILE.education.institution} (${PROFILE.education.location}). ${PROFILE.intro}`,
      links: [
        { label: 'About Section', to: '/#about' },
        { label: 'Education Journey', to: '/#journey' },
        { label: 'Printable Resume', to: '/resume' },
      ],
    }
  }

  if (/\b(resume|cv|pdf|print)\b/.test(q)) {
    return {
      reply: `You can view ${FIRST_NAME}'s concise single-column Resume page (/resume), verified from portfolio data and ready to print or save as an A4 PDF.`,
      links: [{ label: 'Open Resume', to: '/resume' }],
    }
  }

  if (/\b(universe|3d|command|shortcut|navigate)\b/.test(q)) {
    return {
      reply: `You can explore the 3D Developer Universe (/universe), browse all ${SKILLS.length} study guides (/learn/:slug), or press Ctrl+K (⌘K on macOS) to open the Command Deck.`,
      links: [{ label: 'Enter 3D Universe', to: '/universe' }],
    }
  }

  if (/\b(gpa|grade|marks|salary|internship|job|experience|phone|age|birthday)\b/.test(q)) {
    return {
      reply: `${FIRST_NAME}'s portfolio does not publish GPA, personal phone/age details, or prior employment—he is a ${PROFILE.education.year}. Please reach out directly via email or the Contact form for specific inquiries.`,
      links: [
        { label: 'Contact Section', to: '/#contact' },
        { label: 'View Resume', to: '/resume' },
      ],
    }
  }

  return {
    reply: `I'm focused specifically on ${FULL_NAME}'s portfolio, so I can't help with unrelated topics. Ask about what he's learning, his tech stack, GitHub repositories, Resume, or contact details.`,
    links: [
      { label: 'Skills Stack', to: '/#skills' },
      { label: 'Build Observatory', to: '/#projects' },
      { label: 'Contact', to: '/#contact' },
    ],
  }
}

export async function checkPortfolioChatStatus(): Promise<{
  ok: boolean
  mode: 'ai' | 'local'
  error?: string
}> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 3500)

  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })

    if (response.status === 404 || response.status === 405) {
      return { ok: true, mode: 'local' }
    }

    if (!response.ok) {
      return {
        ok: false,
        mode: 'local',
        error: 'Could not reach the portfolio guide right now.',
      }
    }

    const parsed = (await response.json()) as Partial<ChatClientResponse>
    return {
      ok: true,
      mode: parsed.mode === 'ai' ? 'ai' : 'local',
    }
  } catch {
    return {
      ok: false,
      mode: 'local',
      error: 'Connection check failed. You can retry or continue with local answers.',
    }
  } finally {
    window.clearTimeout(timeout)
  }
}

export async function sendPortfolioChatMessage(
  message: string,
  history: ChatHistoryTurn[],
  repos: ObservatoryRepo[]
): Promise<ChatClientResponse> {
  const trimmed = message.trim()
  if (!trimmed) {
    return {
      ok: false,
      mode: 'error',
      code: 'EMPTY_MESSAGE',
      reply: 'Please enter a question about Debangan’s portfolio.',
    }
  }
  if (trimmed.length > CHAT_MAX_CHARS) {
    return {
      ok: false,
      mode: 'error',
      code: 'MESSAGE_TOO_LONG',
      reply: `Questions must be ${CHAT_MAX_CHARS} characters or fewer.`,
    }
  }

  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 14000)

  try {
    const response = await fetch(CHAT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        message: trimmed,
        history: history.slice(-6),
      }),
      signal: controller.signal,
    })

    let parsed: ChatClientResponse | null = null
    try {
      parsed = (await response.json()) as ChatClientResponse
    } catch {
      parsed = null
    }

    if (response.ok && parsed && parsed.ok) {
      if (parsed.mode === 'ai') {
        return parsed
      }
      // Server explicitly responded in local mode; enrich with synced frontend repos
      const grounded = buildGroundedLocalAnswer(trimmed, repos)
      return {
        ok: true,
        mode: 'local',
        provider: 'local',
        reply: grounded.reply,
        links: grounded.links,
      }
    }

    // Static hosting without /api/chat route cleanly uses Stage 1 local portfolio guide
    if (response.status === 404 || response.status === 405) {
      const grounded = buildGroundedLocalAnswer(trimmed, repos)
      return {
        ok: true,
        mode: 'local',
        provider: 'local',
        reply: grounded.reply,
        links: grounded.links,
      }
    }

    return {
      ok: false,
      mode: 'error',
      code: parsed?.code || `HTTP_${response.status}`,
      reply:
        parsed?.reply ||
        'Unable to reach the assistant right now. You can retry or switch to local portfolio answers.',
    }
  } catch (err) {
    const timedOut = err instanceof Error && err.name === 'AbortError'
    return {
      ok: false,
      mode: 'error',
      code: timedOut ? 'TIMEOUT' : 'NETWORK_ERROR',
      reply: timedOut
        ? 'The assistant took too long to respond. Please try again or use a local portfolio answer.'
        : 'Network error while reaching the assistant. Please retry or use a local portfolio answer.',
    }
  } finally {
    window.clearTimeout(timeout)
  }
}
