import { createHash } from 'node:crypto'
import { checkRateLimit } from '../contact/rateLimit.ts'
import { ChatProviderError, generatePortfolioChatReply } from './providers.ts'
import type { ChatApiResponse, ChatHistoryTurn, ChatProviderEnv } from './types.ts'

const MAX_QUESTION_CHARS = 500
const MAX_HISTORY_TURNS = 6
const CHAT_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 15 }

export interface IncomingChatRequest {
  method: string
  clientIp: string
  body: unknown
  env: ChatProviderEnv
}

export interface OutgoingChatResponse {
  status: number
  headers: Record<string, string>
  body: ChatApiResponse
}

function hashIp(ip: string): string {
  return `chat:${createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 12)}`
}

function sanitizeHistory(raw: unknown): ChatHistoryTurn[] {
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (item): item is { role: unknown; content: unknown } =>
        Boolean(item && typeof item === 'object')
    )
    .slice(-MAX_HISTORY_TURNS)
    .map((item) => ({
      role: item.role === 'assistant' ? ('assistant' as const) : ('user' as const),
      content: typeof item.content === 'string' ? item.content.trim().slice(0, MAX_QUESTION_CHARS) : '',
    }))
    .filter((item) => item.content.length > 0)
}

export async function handleChatRequest(
  req: IncomingChatRequest
): Promise<OutgoingChatResponse> {
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }

  if (req.method.toUpperCase() === 'GET') {
    const providerName = req.env.AI_PROVIDER?.trim().toLowerCase() || 'local'
    const aiReady = Boolean(
      req.env.AI_API_KEY?.trim() && (providerName === 'openai' || providerName === 'gemini' || providerName === 'custom')
    )
    return {
      status: 200,
      headers: baseHeaders,
      body: {
        ok: true,
        mode: aiReady ? 'ai' : 'local',
        provider: aiReady ? providerName : 'local',
        reply: 'Guide ready.',
      },
    }
  }

  if (req.method.toUpperCase() !== 'POST') {
    return {
      status: 405,
      headers: { ...baseHeaders, Allow: 'GET, POST' },
      body: {
        ok: false,
        mode: 'error',
        code: 'METHOD_NOT_ALLOWED',
        reply: 'Only GET or POST requests are accepted at this endpoint.',
      },
    }
  }

  const limit = checkRateLimit(hashIp(req.clientIp), Date.now(), CHAT_RATE_LIMIT)
  if (!limit.allowed) {
    return {
      status: 429,
      headers: {
        ...baseHeaders,
        'Retry-After': String(limit.retryAfterSeconds),
      },
      body: {
        ok: false,
        mode: 'error',
        code: 'RATE_LIMITED',
        retryAfterSeconds: limit.retryAfterSeconds,
        reply: `Too many chat requests from this address. Please wait ${limit.retryAfterSeconds}s and try again.`,
      },
    }
  }

  const rawBody =
    req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : null
  const rawMessage = typeof rawBody?.message === 'string' ? rawBody.message.trim() : ''

  if (!rawMessage) {
    return {
      status: 400,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'error',
        code: 'EMPTY_MESSAGE',
        reply: 'Please enter a question about Debangan’s portfolio.',
      },
    }
  }

  if (rawMessage.length > MAX_QUESTION_CHARS) {
    return {
      status: 400,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'error',
        code: 'MESSAGE_TOO_LONG',
        reply: `Please keep your question under ${MAX_QUESTION_CHARS} characters.`,
      },
    }
  }

  const history = sanitizeHistory(rawBody?.history)

  try {
    const result = await generatePortfolioChatReply(rawMessage, history, req.env)
    return {
      status: 200,
      headers: baseHeaders,
      body: {
        ok: true,
        mode: result.mode,
        provider: result.provider,
        model: result.model,
        reply: result.reply,
        links: result.links,
      },
    }
  } catch (err) {
    if (err instanceof ChatProviderError) {
      return {
        status: err.status,
        headers: baseHeaders,
        body: {
          ok: false,
          mode: 'error',
          code: err.code,
          reply: err.message,
        },
      }
    }

    return {
      status: 500,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'error',
        code: 'INTERNAL_ERROR',
        reply: 'Something went wrong while generating a reply. Please try again.',
      },
    }
  }
}
