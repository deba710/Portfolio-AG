export type ContactFieldName = 'name' | 'email' | 'subject' | 'message'

export interface ContactSubmissionInput {
  name: string
  email: string
  subject: string
  message: string
  website: string // honeypot
  elapsedMs: number
}

export interface ContactSubmissionResult {
  ok: boolean
  mode: 'live' | 'demo' | 'error'
  provider?: string
  code: string
  message: string
  fieldErrors?: Partial<Record<ContactFieldName, string>>
  retryAfterSeconds?: number
}

const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact'
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateContactFormClient(
  values: Pick<ContactSubmissionInput, ContactFieldName>
): Partial<Record<ContactFieldName, string>> {
  const errors: Partial<Record<ContactFieldName, string>> = {}
  const name = values.name.trim()
  const email = values.email.trim()
  const subject = values.subject.trim()
  const message = values.message.trim()

  if (!name) {
    errors.name = 'Please enter your name.'
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.'
  } else if (name.length > 80) {
    errors.name = 'Name cannot exceed 80 characters.'
  }

  if (!email) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    errors.email = 'Please enter a valid email address.'
  }

  if (!subject) {
    errors.subject = 'Please enter a subject.'
  } else if (subject.length < 3) {
    errors.subject = 'Subject must be at least 3 characters.'
  } else if (subject.length > 140) {
    errors.subject = 'Subject cannot exceed 140 characters.'
  }

  if (!message) {
    errors.message = 'Please write your message.'
  } else if (message.length < 10) {
    errors.message = 'Message must be at least 10 characters.'
  } else if (message.length > 2500) {
    errors.message = 'Message cannot exceed 2500 characters.'
  }

  return errors
}

export async function submitContactMessage(
  payload: ContactSubmissionInput
): Promise<ContactSubmissionResult> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 12000)

  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    })

    let parsed: ContactSubmissionResult | null = null
    try {
      parsed = (await response.json()) as ContactSubmissionResult
    } catch {
      parsed = null
    }

    if (parsed && typeof parsed.message === 'string') {
      return parsed
    }

    if (response.status === 404 || response.status === 405) {
      return {
        ok: false,
        mode: 'error',
        code: 'BACKEND_UNAVAILABLE',
        message:
          'No contact API server is mounted on this host. Run with Vite dev/Node or deploy /api/contact to enable submissions, or email debangan2007@gmail.com directly.',
      }
    }

    return {
      ok: false,
      mode: 'error',
      code: 'UNEXPECTED_RESPONSE',
      message:
        'Received an unexpected response from the server. Please try again or email debangan2007@gmail.com directly.',
    }
  } catch (error) {
    const isAbort = error instanceof DOMException && error.name === 'AbortError'
    return {
      ok: false,
      mode: 'error',
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? 'Request timed out. Please try again or email debangan2007@gmail.com directly.'
        : 'Unable to reach the contact server. Please check your connection or email debangan2007@gmail.com directly.',
    }
  } finally {
    window.clearTimeout(timeout)
  }
}
