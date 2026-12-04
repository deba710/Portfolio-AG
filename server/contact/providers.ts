import type {
  EmailProvider,
  ProviderConfigEnv,
  ProviderSendResult,
  SanitizedContactMessage,
} from './types.ts'
import { escapeHtml } from './validation.ts'

function buildPlainTextBody(msg: SanitizedContactMessage): string {
  return [
    `New portfolio contact inquiry`,
    `From: ${msg.name} <${msg.email}>`,
    `Subject: ${msg.subject}`,
    `Submitted: ${msg.submittedAt}`,
    ``,
    msg.message,
  ].join('\n')
}

function buildHtmlBody(msg: SanitizedContactMessage): string {
  return `
    <div style="font-family: system-ui, -apple-system, sans-serif; color: #111; line-height: 1.6;">
      <h2 style="margin-bottom: 8px;">New Portfolio Message</h2>
      <p><strong>From:</strong> ${escapeHtml(msg.name)} (${escapeHtml(msg.email)})</p>
      <p><strong>Subject:</strong> ${escapeHtml(msg.subject)}</p>
      <p><strong>Submitted:</strong> ${escapeHtml(msg.submittedAt)}</p>
      <hr style="border: none; border-top: 1px solid #ddd; margin: 16px 0;" />
      <p style="white-space: pre-wrap;">${escapeHtml(msg.message)}</p>
    </div>
  `.trim()
}

/**
 * Default safe Demo Provider used whenever no email API key is configured.
 * Never fakes real email delivery — explicitly returns mode: 'demo'.
 */
class DemoEmailProvider implements EmailProvider {
  readonly id = 'demo'

  isConfigured(): boolean {
    return true
  }

  async send(payload: SanitizedContactMessage): Promise<ProviderSendResult> {
    // Log sanitized metadata on the server only (no secrets exposed)
    console.info(
      `[contact:demo] Validated inquiry from ${payload.name} <${payload.email}> — subject "${payload.subject}"`
    )
    return {
      mode: 'demo',
      provider: this.id,
      messageId: `demo_${Date.now()}`,
    }
  }
}

/**
 * Example REST adapter for Resend (https://resend.com/docs/api-reference/emails/send-email).
 * Activated only when EMAIL_PROVIDER=resend and EMAIL_API_KEY + CONTACT_TO_EMAIL are set.
 */
class ResendEmailProvider implements EmailProvider {
  readonly id = 'resend'

  isConfigured(env: ProviderConfigEnv): boolean {
    return Boolean(env.EMAIL_API_KEY && env.CONTACT_TO_EMAIL)
  }

  async send(
    payload: SanitizedContactMessage,
    env: ProviderConfigEnv
  ): Promise<ProviderSendResult> {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.EMAIL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL || 'Portfolio Contact <onboarding@resend.dev>',
        to: [env.CONTACT_TO_EMAIL],
        reply_to: payload.email,
        subject: `[Portfolio] ${payload.subject}`,
        text: buildPlainTextBody(payload),
        html: buildHtmlBody(payload),
      }),
    })

    if (!res.ok) {
      throw new Error(`Email provider rejected delivery (HTTP ${res.status}).`)
    }

    const data = (await res.json()) as { id?: string }
    return {
      mode: 'live',
      provider: this.id,
      messageId: data.id,
    }
  }
}

/**
 * Provider-agnostic HTTP JSON adapter for any custom email relay / webhook endpoint.
 * Activated when EMAIL_PROVIDER=custom and EMAIL_API_KEY + EMAIL_CUSTOM_ENDPOINT are set.
 */
class CustomHttpEmailProvider implements EmailProvider {
  readonly id = 'custom'

  isConfigured(env: ProviderConfigEnv): boolean {
    return Boolean(env.EMAIL_API_KEY && env.EMAIL_CUSTOM_ENDPOINT && env.CONTACT_TO_EMAIL)
  }

  async send(
    payload: SanitizedContactMessage,
    env: ProviderConfigEnv
  ): Promise<ProviderSendResult> {
    const res = await fetch(env.EMAIL_CUSTOM_ENDPOINT!, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.EMAIL_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        to: env.CONTACT_TO_EMAIL,
        from: env.CONTACT_FROM_EMAIL,
        replyTo: payload.email,
        name: payload.name,
        email: payload.email,
        subject: payload.subject,
        text: buildPlainTextBody(payload),
        html: buildHtmlBody(payload),
      }),
    })

    if (!res.ok) {
      throw new Error(`Custom email endpoint returned HTTP ${res.status}.`)
    }

    return {
      mode: 'live',
      provider: this.id,
    }
  }
}

const PROVIDERS: Record<string, EmailProvider> = {
  demo: new DemoEmailProvider(),
  resend: new ResendEmailProvider(),
  custom: new CustomHttpEmailProvider(),
}

/**
 * Resolves the active provider from server-only environment variables.
 * Falls back safely to DemoEmailProvider unless a live provider is both selected
 * and configured with its required server secrets.
 */
export function resolveEmailProvider(env: ProviderConfigEnv): EmailProvider {
  const requested = (env.EMAIL_PROVIDER || 'demo').trim().toLowerCase()
  const candidate = PROVIDERS[requested]

  if (candidate && candidate.id !== 'demo' && candidate.isConfigured(env)) {
    return candidate
  }

  return PROVIDERS.demo
}
