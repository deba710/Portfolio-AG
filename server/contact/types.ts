export type DeliveryMode = 'live' | 'demo'

export interface ContactRequestPayload {
  name?: unknown
  email?: unknown
  subject?: unknown
  message?: unknown
  /** Hidden anti-spam honeypot field — must remain empty for legitimate users */
  website?: unknown
  /** Optional elapsed form interaction time in ms for basic bot screening */
  elapsedMs?: unknown
}

export interface SanitizedContactMessage {
  name: string
  email: string
  subject: string
  message: string
  submittedAt: string
  ipHash: string
}

export interface ProviderConfigEnv {
  EMAIL_PROVIDER?: string
  EMAIL_API_KEY?: string
  CONTACT_TO_EMAIL?: string
  CONTACT_FROM_EMAIL?: string
  EMAIL_CUSTOM_ENDPOINT?: string
}

export interface ProviderSendResult {
  mode: DeliveryMode
  provider: string
  messageId?: string
}

/**
 * Provider-independent email delivery contract.
 * Implement this interface to plug in any transactional email API
 * (Resend, SendGrid, Postmark, Mailgun, Nodemailer/SMTP, custom webhook, etc.)
 * without modifying the validation, security, or frontend layers.
 */
export interface EmailProvider {
  readonly id: string
  isConfigured(env: ProviderConfigEnv): boolean
  send(
    payload: SanitizedContactMessage,
    env: ProviderConfigEnv
  ): Promise<ProviderSendResult>
}

export interface ContactApiResponse {
  ok: boolean
  mode: DeliveryMode | 'error'
  provider?: string
  code:
    | 'DELIVERED'
    | 'DEMO_MODE'
    | 'SPAM_IGNORED'
    | 'VALIDATION_ERROR'
    | 'RATE_LIMITED'
    | 'PROVIDER_ERROR'
    | 'METHOD_NOT_ALLOWED'
  message: string
  fieldErrors?: Partial<Record<'name' | 'email' | 'subject' | 'message', string>>
  retryAfterSeconds?: number
}
