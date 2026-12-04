# Debangan Bera — Portfolio

Interactive developer portfolio built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **GSAP (`ScrollTrigger` + `SplitText`)**, **Lenis**, **Three.js**, and **Lucide Icons**, paired with a provider-independent server contact endpoint.

---

## Quick Start

```bash
npm install
npm run dev
```

*(On Windows PowerShell if `.ps1` scripts are restricted, run `npm.cmd install` and `npm.cmd run dev`.)*

---

## Editing Personal Content, Portrait & Placeholders

All profile information, learning-stage skills, project slots, portrait path, and social links live in one file:

- `src/data/portfolio.ts`
  - **`PROFILE.portrait.imageUrl`**: Replace `null` with your portrait path (e.g. `'/portrait.jpg'` placed inside `public/`).
  - **`PROFILE.links.linkedin`**: Replace the editable placeholder with your real LinkedIn URL and set `linkedinIsPlaceholder: false`.
  - **`PROJECT_SLOTS`**: Update titles, descriptions, technologies, GitHub repo URLs, and `demoUrl` as you build new projects.
  - **`JOURNEY_MILESTONES`**: Add real hackathon or coursework milestones in the editable slot.

---

## Contact Form & Email API Architecture

The contact form submits to `POST /api/contact` (`src/services/contactClient.ts` → `server/contact/handler.ts` & `api/contact.ts`).

### Security Guarantees
1. **No Secrets in Frontend Code**: `VITE_` environment variables are never used for API keys. All provider credentials (`EMAIL_API_KEY`) are read exclusively on the server (`vite.config.ts` dev/preview middleware and `api/contact.ts` serverless handler).
2. **Validation & Sanitization**: `server/contact/validation.ts` validates required fields, email format, and character limits, strips CRLF/control characters (preventing header injection), and escapes HTML entities.
3. **Anti-Spam & Rate Limiting**: Includes a hidden honeypot field (`website`), minimum submission timing check, and a sliding-window IP rate limiter (`server/contact/rateLimit.ts`: 5 requests per 10 minutes per IP).
4. **Honest Demo Mode**: When no live provider key is configured (`EMAIL_PROVIDER=demo` or missing `EMAIL_API_KEY`), the backend returns `{ ok: true, mode: "demo" }`, and the UI explicitly notifies the visitor that no real email was sent.

### How to Enable Live Email Delivery Later

1. Copy `.env.example` to `.env` (for local testing) or configure environment variables in your hosting dashboard (e.g., Vercel Project Settings → Environment Variables):
   ```env
   EMAIL_PROVIDER=resend
   EMAIL_API_KEY=your_secret_provider_api_key
   CONTACT_TO_EMAIL=debangan2007@gmail.com
   CONTACT_FROM_EMAIL="Portfolio Contact <verified-sender@yourdomain.com>"
   ```
2. **Using a different provider** (SendGrid, Postmark, Mailgun, Nodemailer/SMTP, etc.):
   - Open `server/contact/providers.ts`.
   - Implement the `EmailProvider` interface (`id`, `isConfigured(env)`, `send(payload, env)`).
   - Register your provider in the `PROVIDERS` map and set `EMAIL_PROVIDER=<your-provider-id>` in `.env`.
   - Alternatively, set `EMAIL_PROVIDER=custom` with `EMAIL_CUSTOM_ENDPOINT` and `EMAIL_API_KEY` to forward JSON payloads to your own email relay.

---

## Verification Commands

```bash
npm run build   # TypeScript check (tsc -b) + Vite production bundle
npm run lint    # Oxlint static analysis
```
