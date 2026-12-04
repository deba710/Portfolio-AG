import { handleChatRequest } from '../server/chat/handler.ts'

interface ServerlessReq {
  method?: string
  headers?: Record<string, string | string[] | undefined>
  body?: unknown
  socket?: { remoteAddress?: string }
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes
  setHeader: (name: string, value: string) => void
  json: (payload: unknown) => void
}

function getClientIp(req: ServerlessReq): string {
  const forwarded = req.headers?.['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

/**
 * Serverless endpoint for Vercel / Node deployments at POST /api/chat.
 * Reads AI provider credentials strictly from server-side process.env.
 */
export default async function handler(req: ServerlessReq, res: ServerlessRes) {
  let parsedBody = req.body
  if (typeof parsedBody === 'string') {
    try {
      parsedBody = JSON.parse(parsedBody)
    } catch {
      parsedBody = null
    }
  }

  const outcome = await handleChatRequest({
    method: req.method || 'GET',
    clientIp: getClientIp(req),
    body: parsedBody,
    env: {
      AI_PROVIDER: process.env.AI_PROVIDER,
      AI_API_KEY: process.env.AI_API_KEY,
      AI_MODEL: process.env.AI_MODEL,
      AI_BASE_URL: process.env.AI_BASE_URL,
    },
  })

  for (const [key, value] of Object.entries(outcome.headers)) {
    res.setHeader(key, value)
  }

  return res.status(outcome.status).json(outcome.body)
}
