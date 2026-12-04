import { handleContactRequest } from '../server/contact/handler.ts'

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
 * Serverless endpoint ready for Vercel / Node deployments at POST /api/contact.
 * Reads secrets exclusively from server-side process.env (never VITE_ prefixed).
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

  const outcome = await handleContactRequest({
    method: req.method || 'GET',
    clientIp: getClientIp(req),
    body: parsedBody,
    env: {
      EMAIL_PROVIDER: process.env.EMAIL_PROVIDER,
      EMAIL_API_KEY: process.env.EMAIL_API_KEY,
      CONTACT_TO_EMAIL: process.env.CONTACT_TO_EMAIL,
      CONTACT_FROM_EMAIL: process.env.CONTACT_FROM_EMAIL,
      EMAIL_CUSTOM_ENDPOINT: process.env.EMAIL_CUSTOM_ENDPOINT,
    },
  })

  for (const [key, value] of Object.entries(outcome.headers)) {
    res.setHeader(key, value)
  }

  return res.status(outcome.status).json(outcome.body)
}
