export type ChatRole = 'user' | 'assistant'

export interface ChatHistoryTurn {
  role: ChatRole
  content: string
}

export interface ChatActionLink {
  label: string
  to: string
  external?: boolean
}

export type ChatReplyMode = 'ai' | 'local' | 'error'

export interface ChatApiResponse {
  ok: boolean
  mode: ChatReplyMode
  provider?: string
  model?: string
  code?: string
  reply: string
  links?: ChatActionLink[]
  retryAfterSeconds?: number
}

export interface ChatProviderEnv {
  AI_PROVIDER?: string
  AI_API_KEY?: string
  AI_MODEL?: string
  AI_BASE_URL?: string
}
