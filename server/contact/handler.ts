import { createHash } from 'node:crypto'
import { resolveEmailProvider } from './providers.ts'
import { checkRateLimit } from './rateLimit.ts'
import type { ContactApiResponse, ProviderConfigEnv } from './types.ts'
import { validateAndSanitizeContact } from './validation.ts'

export interface IncomingContactRequest {
  method: string
  clientIp: string
  body: unknown
  env: ProviderConfigEnv
}

export interface OutgoingContactResponse {
  status: number
  headers: Record<string, string>
  body: ContactApiResponse
}

function hashIp(ip: string): string {
  return createHash('sha256').update(ip || 'unknown').digest('hex').slice(0, 12)
}

export async function handleContactRequest(
  req: IncomingContactRequest
): Promise<OutgoingContactResponse> {
  const baseHeaders: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  }

  if (req.method.toUpperCase() !== 'POST') {
    return {
      status: 405,
      headers: { ...baseHeaders, Allow: 'POST' },
      body: {
        ok: false,
        mode: 'error',
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST requests are accepted at this endpoint.',
      },
    }
  }

  const ipHash = hashIp(req.clientIp)
  const limit = checkRateLimit(ipHash)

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
        message: `Too many messages sent recently. Please wait ${limit.retryAfterSeconds}s and try again.`,
      },
    }
  }

  const validation = validateAndSanitizeContact(req.body)

  if (validation.kind === 'spam') {
    // Acknowledge silently without sending email so automated spam bots don't retry
    return {
      status: 202,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'demo',
        code: 'SPAM_IGNORED',
        message: 'Submission filtered by anti-spam protection.',
      },
    }
  }

  if (validation.kind === 'invalid') {
    return {
      status: 400,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'error',
        code: 'VALIDATION_ERROR',
        fieldErrors: validation.fieldErrors,
        message: validation.message,
      },
    }
  }

  const provider = resolveEmailProvider(req.env)

  try {
    const result = await provider.send(
      {
        ...validation.data,
        submittedAt: new Date().toISOString(),
        ipHash,
      },
      req.env
    )

    if (result.mode === 'demo') {
      return {
        status: 200,
        headers: baseHeaders,
        body: {
          ok: true,
          mode: 'demo',
          provider: result.provider,
          code: 'DEMO_MODE',
          message:
            'Demo mode active: your message passed server validation, but no email was sent because an API key is not configured yet.',
        },
      }
    }

    return {
      status: 200,
      headers: baseHeaders,
      body: {
        ok: true,
        mode: 'live',
        provider: result.provider,
        code: 'DELIVERED',
        message: 'Your message was sent successfully. Thank you for reaching out!',
      },
    }
  } catch (err) {
    // Log generic server error internally; never expose secrets or stack traces to browser
    console.error('[contact:delivery-error]', err instanceof Error ? err.message : 'Unknown error')
    return {
      status: 502,
      headers: baseHeaders,
      body: {
        ok: false,
        mode: 'error',
        code: 'PROVIDER_ERROR',
        message:
          'Unable to deliver your message right now due to an email service error. Please try again or email debangan2007@gmail.com directly.',
      },
    }
  }
}
