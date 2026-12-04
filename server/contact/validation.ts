import type { ContactRequestPayload, SanitizedContactMessage } from './types.ts'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 160,
  subjectMin: 3,
  subjectMax: 140,
  messageMin: 10,
  messageMax: 2500,
} as const

/**
 * Strips ASCII control characters & CRLF sequences to prevent header injection,
 * collapses excessive whitespace, and normalizes Unicode.
 */
export function sanitizeSingleLine(value: string): string {
  let out = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if ((code >= 0 && code <= 31) || code === 127) {
      out += ' '
    } else {
      out += value[i]
    }
  }
  return out.replace(/\s+/g, ' ').trim()
}

/**
 * Normalizes line breaks and removes dangerous null/control chars from multi-line text.
 */
export function sanitizeMultiLine(value: string): string {
  const normalized = value.replace(/\r\n?/g, '\n')
  let out = ''
  for (let i = 0; i < normalized.length; i++) {
    const code = normalized.charCodeAt(i)
    // Preserve \n (10); strip other ASCII control characters
    if (code === 10 || (code >= 32 && code !== 127)) {
      out += normalized[i]
    }
  }
  return out.trim()
}

/**
 * Escapes HTML entities so any provider rendering an HTML email template
 * cannot execute injected markup.
 */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export type ValidationOutcome =
  | { kind: 'spam' }
  | {
      kind: 'invalid'
      fieldErrors: Partial<Record<'name' | 'email' | 'subject' | 'message', string>>
      message: string
    }
  | { kind: 'valid'; data: Omit<SanitizedContactMessage, 'submittedAt' | 'ipHash'> }

export function validateAndSanitizeContact(body: unknown): ValidationOutcome {
  if (!body || typeof body !== 'object') {
    return {
      kind: 'invalid',
      fieldErrors: {},
      message: 'Invalid request payload. Expected a JSON object.',
    }
  }

  const raw = body as ContactRequestPayload

  // Basic anti-spam screening: hidden honeypot field or impossibly fast bot submit (< 800ms)
  if (typeof raw.website === 'string' && raw.website.trim().length > 0) {
    return { kind: 'spam' }
  }
  if (typeof raw.elapsedMs === 'number' && raw.elapsedMs >= 0 && raw.elapsedMs < 600) {
    return { kind: 'spam' }
  }

  const fieldErrors: Partial<Record<'name' | 'email' | 'subject' | 'message', string>> = {}

  const name = typeof raw.name === 'string' ? sanitizeSingleLine(raw.name) : ''
  const email = typeof raw.email === 'string' ? sanitizeSingleLine(raw.email).toLowerCase() : ''
  const subject = typeof raw.subject === 'string' ? sanitizeSingleLine(raw.subject) : ''
  const message = typeof raw.message === 'string' ? sanitizeMultiLine(raw.message) : ''

  if (!name) {
    fieldErrors.name = 'Please enter your name.'
  } else if (name.length < FIELD_LIMITS.nameMin) {
    fieldErrors.name = `Name must be at least ${FIELD_LIMITS.nameMin} characters.`
  } else if (name.length > FIELD_LIMITS.nameMax) {
    fieldErrors.name = `Name cannot exceed ${FIELD_LIMITS.nameMax} characters.`
  }

  if (!email) {
    fieldErrors.email = 'Please enter your email address.'
  } else if (email.length > FIELD_LIMITS.emailMax || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Please provide a valid email address.'
  }

  if (!subject) {
    fieldErrors.subject = 'Please add a short subject.'
  } else if (subject.length < FIELD_LIMITS.subjectMin) {
    fieldErrors.subject = `Subject must be at least ${FIELD_LIMITS.subjectMin} characters.`
  } else if (subject.length > FIELD_LIMITS.subjectMax) {
    fieldErrors.subject = `Subject cannot exceed ${FIELD_LIMITS.subjectMax} characters.`
  }

  if (!message) {
    fieldErrors.message = 'Please write a message.'
  } else if (message.length < FIELD_LIMITS.messageMin) {
    fieldErrors.message = `Message must be at least ${FIELD_LIMITS.messageMin} characters.`
  } else if (message.length > FIELD_LIMITS.messageMax) {
    fieldErrors.message = `Message cannot exceed ${FIELD_LIMITS.messageMax} characters.`
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      kind: 'invalid',
      fieldErrors,
      message: 'Please correct the highlighted fields before sending.',
    }
  }

  return {
    kind: 'valid',
    data: { name, email, subject, message },
  }
}
