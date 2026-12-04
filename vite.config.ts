import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { handleChatRequest } from './server/chat/handler.ts'
import { handleContactRequest } from './server/contact/handler.ts'

const MAX_BODY_BYTES = 32 * 1024

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let total = 0
    const chunks: Buffer[] = []

    req.on('data', (chunk: Buffer) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })

    req.on('end', () => {
      if (!chunks.length) {
        resolve(null)
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        resolve(null)
      }
    })

    req.on('error', reject)
  })
}

function resolveClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || '127.0.0.1'
}

function writeOutcome(
  res: ServerResponse,
  outcome: { status: number; headers: Record<string, string>; body: unknown }
) {
  res.statusCode = outcome.status
  for (const [key, value] of Object.entries(outcome.headers)) {
    res.setHeader(key, value)
  }
  res.end(JSON.stringify(outcome.body))
}

function portfolioApiPlugin(serverEnv: Record<string, string>): Plugin {
  const attachMiddleware = (
    middlewares: { use: (path: string, fn: (req: IncomingMessage, res: ServerResponse) => void) => void }
  ) => {
    middlewares.use('/api/contact', async (req, res) => {
      let body: unknown = null
      if ((req.method || 'GET').toUpperCase() === 'POST') {
        try {
          body = await readJsonBody(req)
        } catch {
          res.statusCode = 413
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(
            JSON.stringify({
              ok: false,
              mode: 'error',
              code: 'VALIDATION_ERROR',
              message: 'Message payload is too large.',
            })
          )
          return
        }
      }

      const outcome = await handleContactRequest({
        method: req.method || 'GET',
        clientIp: resolveClientIp(req),
        body,
        env: {
          EMAIL_PROVIDER: serverEnv.EMAIL_PROVIDER,
          EMAIL_API_KEY: serverEnv.EMAIL_API_KEY,
          CONTACT_TO_EMAIL: serverEnv.CONTACT_TO_EMAIL,
          CONTACT_FROM_EMAIL: serverEnv.CONTACT_FROM_EMAIL,
          EMAIL_CUSTOM_ENDPOINT: serverEnv.EMAIL_CUSTOM_ENDPOINT,
        },
      })

      writeOutcome(res, outcome)
    })

    middlewares.use('/api/chat', async (req, res) => {
      let body: unknown = null
      if ((req.method || 'GET').toUpperCase() === 'POST') {
        try {
          body = await readJsonBody(req)
        } catch {
          res.statusCode = 413
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(
            JSON.stringify({
              ok: false,
              mode: 'error',
              code: 'PAYLOAD_TOO_LARGE',
              reply: 'Request payload is too large.',
            })
          )
          return
        }
      }

      const outcome = await handleChatRequest({
        method: req.method || 'GET',
        clientIp: resolveClientIp(req),
        body,
        env: {
          AI_PROVIDER: serverEnv.AI_PROVIDER,
          AI_API_KEY: serverEnv.AI_API_KEY,
          AI_MODEL: serverEnv.AI_MODEL,
          AI_BASE_URL: serverEnv.AI_BASE_URL,
        },
      })

      writeOutcome(res, outcome)
    })
  }

  return {
    name: 'portfolio-api-plugin',
    configureServer(server) {
      attachMiddleware(server.middlewares)
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares)
    },
  }
}

export default defineConfig(({ mode }) => {
  // Server-only env loaded here; never expose non-VITE_ keys to client bundle
  const serverEnv = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), portfolioApiPlugin(serverEnv)],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/three')) return 'vendor-three'
            if (id.includes('node_modules/gsap') || id.includes('node_modules/lenis')) {
              return 'vendor-motion'
            }
          },
        },
      },
    },
  }
})
