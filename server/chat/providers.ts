import { buildLocalPortfolioReply, PORTFOLIO_SYSTEM_PROMPT } from './portfolioContext.ts'
import type { ChatHistoryTurn, ChatProviderEnv } from './types.ts'

export interface ChatProviderOutcome {
  mode: 'ai' | 'local'
  provider: string
  model?: string
  reply: string
  links?: Array<{ label: string; to: string; external?: boolean }>
}

export class ChatProviderError extends Error {
  readonly code: string
  readonly status: number

  constructor(code: string, status: number, message: string) {
    super(message)
    this.code = code
    this.status = status
  }
}

const REQUEST_TIMEOUT_MS = 12000

async function callOpenAiCompatible(
  question: string,
  history: ChatHistoryTurn[],
  env: ChatProviderEnv
): Promise<ChatProviderOutcome> {
  const apiKey = env.AI_API_KEY?.trim()
  if (!apiKey) {
    const local = buildLocalPortfolioReply(question)
    return { mode: 'local', provider: 'local', ...local }
  }

  const baseUrl = (env.AI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/$/, '')
  const model = env.AI_MODEL?.trim() || 'gpt-4o-mini'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.25,
        max_tokens: 320,
        messages: [
          { role: 'system', content: PORTFOLIO_SYSTEM_PROMPT },
          ...history.map((turn) => ({ role: turn.role, content: turn.content })),
          { role: 'user', content: question },
        ],
      }),
      signal: controller.signal,
    })

    if (response.status === 429) {
      throw new ChatProviderError(
        'PROVIDER_RATE_LIMITED',
        429,
        'The assistant is receiving many requests right now. Please try again in a moment.'
      )
    }

    if (!response.ok) {
      console.warn('[chat:openai] Upstream provider returned non-OK status:', response.status)
      throw new ChatProviderError(
        'PROVIDER_ERROR',
        502,
        'Unable to reach the AI assistant right now. You can retry or switch to local answers.'
      )
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string | null } }>
    }
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) {
      throw new ChatProviderError(
        'EMPTY_PROVIDER_REPLY',
        502,
        'The assistant returned an empty response. Please try asking again.'
      )
    }

    return {
      mode: 'ai',
      provider: 'openai',
      model,
      reply: content,
    }
  } catch (err) {
    if (err instanceof ChatProviderError) throw err
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ChatProviderError(
        'PROVIDER_TIMEOUT',
        504,
        'The assistant took too long to respond. Please try again.'
      )
    }
    console.warn(
      '[chat:openai] Request failed:',
      err instanceof Error ? err.message : 'Unknown error'
    )
    throw new ChatProviderError(
      'PROVIDER_UNAVAILABLE',
      502,
      'Unable to reach the AI assistant right now.'
    )
  } finally {
    clearTimeout(timer)
  }
}

async function callGemini(
  question: string,
  history: ChatHistoryTurn[],
  env: ChatProviderEnv
): Promise<ChatProviderOutcome> {
  const apiKey = env.AI_API_KEY?.trim()
  if (!apiKey) {
    const local = buildLocalPortfolioReply(question)
    return { mode: 'local', provider: 'local', ...local }
  }

  const model = env.AI_MODEL?.trim() || 'gemini-2.5-flash'
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

  try {
    const contents = [
      ...history.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.content }],
      })),
      { role: 'user', parts: [{ text: question }] },
    ]

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: PORTFOLIO_SYSTEM_PROMPT }] },
        contents,
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 320,
        },
      }),
      signal: controller.signal,
    })

    if (response.status === 429) {
      throw new ChatProviderError(
        'PROVIDER_RATE_LIMITED',
        429,
        'The assistant is receiving many requests right now. Please try again in a moment.'
      )
    }

    if (!response.ok) {
      console.warn('[chat:gemini] Upstream provider returned non-OK status:', response.status)
      throw new ChatProviderError(
        'PROVIDER_ERROR',
        502,
        'Unable to reach the AI assistant right now. You can retry or switch to local answers.'
      )
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> }
      }>
    }
    const content = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? '')
      .join('')
      .trim()

    if (!content) {
      throw new ChatProviderError(
        'EMPTY_PROVIDER_REPLY',
        502,
        'The assistant returned an empty response. Please try asking again.'
      )
    }

    return {
      mode: 'ai',
      provider: 'gemini',
      model,
      reply: content,
    }
  } catch (err) {
    if (err instanceof ChatProviderError) throw err
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ChatProviderError(
        'PROVIDER_TIMEOUT',
        504,
        'The assistant took too long to respond. Please try again.'
      )
    }
    console.warn(
      '[chat:gemini] Request failed:',
      err instanceof Error ? err.message : 'Unknown error'
    )
    throw new ChatProviderError(
      'PROVIDER_UNAVAILABLE',
      502,
      'Unable to reach the AI assistant right now.'
    )
  } finally {
    clearTimeout(timer)
  }
}

export async function generatePortfolioChatReply(
  question: string,
  history: ChatHistoryTurn[],
  env: ChatProviderEnv
): Promise<ChatProviderOutcome> {
  const providerName = env.AI_PROVIDER?.trim().toLowerCase() || 'local'

  if (!env.AI_API_KEY?.trim() || providerName === 'local' || providerName === 'none') {
    const local = buildLocalPortfolioReply(question)
    return { mode: 'local', provider: 'local', ...local }
  }

  if (providerName === 'gemini') {
    return callGemini(question, history, env)
  }

  if (providerName === 'openai' || providerName === 'custom') {
    return callOpenAiCompatible(question, history, env)
  }

  console.warn('[chat] Unknown AI_PROVIDER configured; using local portfolio guide:', providerName)
  const local = buildLocalPortfolioReply(question)
  return { mode: 'local', provider: 'local', ...local }
}
