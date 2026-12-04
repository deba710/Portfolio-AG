import React, { useEffect, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Info,
  Loader2,
  Mail,
  Send,
} from 'lucide-react'
import { HeroAmbientCanvas } from '../components/HeroAmbientCanvas'
import { MagneticButton } from '../components/MagneticButton'
import { HairlineDraw, SpotlightSurface } from '../components/MotionPrimitives'
import { PROFILE } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'
import {
  submitContactMessage,
  validateContactFormClient,
  type ContactFieldName,
  type ContactSubmissionResult,
} from '../services/contactClient'

const CURRENT_YEAR = new Date().getFullYear()

const GitHubMark: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
)

const LinkedInMark: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
)

interface ContactSectionProps {
  onNavigate: (id: string) => void
}

interface FormValues {
  name: string
  email: string
  subject: string
  message: string
  website: string // honeypot
}

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
}

export const ContactSection: React.FC<ContactSectionProps> = ({ onNavigate }) => {
  const sectionRef = useRef<HTMLElement>(null)
  const pinTargetRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const formLoadedAtRef = useRef<number>(0)
  const submittingLockRef = useRef<boolean>(false)

  const [copied, setCopied] = useState(false)
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES)
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactFieldName, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<ContactSubmissionResult | null>(null)
  const [lastSubmittedCopy, setLastSubmittedCopy] = useState<Pick<
    FormValues,
    'subject' | 'message'
  > | null>(null)

  const reduced = prefersReducedMotion()

  useEffect(() => {
    formLoadedAtRef.current = Date.now()
  }, [])

  // Pin inner container during Journey's 90vh 3-fragment tear while keeping
  // outer <section id="contact"> unpinned so its anchor and z-index stay exact.
  useEffect(() => {
    const section = sectionRef.current
    const pinTarget = pinTargetRef.current
    const content = contentRef.current
    if (!section || !pinTarget || !content || reduced) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        content,
        { scale: 0.955, filter: 'brightness(0.68)' },
        {
          scale: 1,
          filter: 'brightness(1)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: pinTarget,
            start: 'top top',
            end: () => `+=${window.innerHeight * 0.9}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      )

      const mobile = isMobileViewport()
      const reveals = content.querySelectorAll('[data-contact-reveal]')
      if (reveals.length) {
        gsap.fromTo(
          reveals,
          {
            y: mobile ? 14 : 24,
            opacity: 0,
            ...(mobile ? {} : { filter: 'blur(4px)' }),
          },
          {
            y: 0,
            opacity: 1,
            ...(mobile ? {} : { filter: 'blur(0px)' }),
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.normal,
            ease: MOTION.ease.editorial,
            clearProps: 'filter,transform',
            scrollTrigger: {
              trigger: section,
              start: () => `top+=${window.innerHeight * 0.15} top`,
              once: true,
            },
          }
        )
      }
    }, section)

    return () => ctx.revert()
  }, [reduced])

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.links.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = `mailto:${PROFILE.links.email}`
    }
  }

  const handleFieldChange = (field: keyof FormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }))
    if (field !== 'website' && fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev }
        delete copy[field]
        return copy
      })
    }
    if (submissionResult) {
      setSubmissionResult(null)
    }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // Prevent duplicate submissions while a request is in flight
    if (submittingLockRef.current || isSubmitting) return

    const errors = validateContactFormClient(values)
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      setSubmissionResult({
        ok: false,
        mode: 'error',
        code: 'CLIENT_VALIDATION_ERROR',
        message: 'Please fix the highlighted fields before sending.',
      })
      return
    }

    submittingLockRef.current = true
    setIsSubmitting(true)
    setSubmissionResult(null)
    setFieldErrors({})

    try {
      const elapsedMs = formLoadedAtRef.current ? Date.now() - formLoadedAtRef.current : 2000
      const result = await submitContactMessage({
        name: values.name,
        email: values.email,
        subject: values.subject,
        message: values.message,
        website: values.website,
        elapsedMs,
      })

      setSubmissionResult(result)

      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors)
      }

      if (result.ok) {
        setLastSubmittedCopy({
          subject: values.subject.trim(),
          message: values.message.trim(),
        })
        setValues(INITIAL_VALUES)
        formLoadedAtRef.current = Date.now()
      }
    } finally {
      submittingLockRef.current = false
      setIsSubmitting(false)
    }
  }

  const mailtoFallbackHref = lastSubmittedCopy
    ? `mailto:${PROFILE.links.email}?subject=${encodeURIComponent(
        lastSubmittedCopy.subject
      )}&body=${encodeURIComponent(lastSubmittedCopy.message)}`
    : `mailto:${PROFILE.links.email}`

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact Debangan Bera"
      className={`relative ${reduced ? '' : '-mt-[190vh]'}`}
      style={{ zIndex: 10 }}
    >
      {!reduced && (
        <span
          data-section-anchor="contact"
          aria-hidden="true"
          className="pointer-events-none absolute left-0 block h-px w-px"
          style={{ top: '90vh' }}
        />
      )}

      <div ref={pinTargetRef} className="relative w-full">
        <footer
          ref={contentRef}
          className="relative flex min-h-screen w-full flex-col justify-between bg-[#050507] editorial-grid-bg px-5 pb-8 pt-24 sm:px-8 sm:pb-10 sm:pt-28 md:px-12 lg:px-16 xl:pr-24"
        >
        {/* Atmospheric Copper & Slate Glow + Subtle Three.js Field */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 20% 28%, rgba(212, 163, 115, 0.11), transparent 48%), radial-gradient(circle at 82% 72%, rgba(111, 134, 149, 0.085), transparent 50%)',
          }}
        />
        <HeroAmbientCanvas intensity={0.65} />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between gap-10">
          {/* Top Metadata Bar */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
              <span className="text-[#d4a373]">06 // EPILOGUE &amp; CONTACT</span>
              <span>OPEN TO LEARNING, COLLABORATIONS &amp; CONVERSATIONS</span>
            </div>
            <HairlineDraw className="h-px w-full bg-white/10" />
          </div>

          {/* Main 2-Column Editorial Grid */}
          <div className="grid grid-cols-1 gap-10 py-2 lg:grid-cols-12 lg:gap-12 items-start">
            {/* Left Column: Cinematic Headings + Intro + Links */}
            <div className="lg:col-span-6 space-y-6 sm:space-y-8">
              <div data-contact-reveal>
                <p className="font-mono text-[11px] tracking-[0.24em] text-[#d4a373] uppercase mb-3">
                  Get In Touch
                </p>
                <h2
                  className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.035em] text-[#f2efe9]"
                  style={{ fontSize: 'clamp(1.95rem, 3.8vw, 3.55rem)' }}
                >
                  LET&apos;S CREATE
                  <span className="block text-[#d4a373]">SOMETHING.</span>
                </h2>
                <p className="mt-3 font-serif italic text-2xl sm:text-3xl text-[#f2efe9]/90">
                  Have an idea? Let&apos;s talk.
                </p>
              </div>

              <p
                data-contact-reveal
                className="max-w-xl font-sans text-sm sm:text-base leading-relaxed text-[#98938a]"
              >
                I&apos;m a first-year B.Tech CSE student at{' '}
                <span className="text-[#f2efe9]">{PROFILE.education.institution}</span>
                —actively learning Java, web fundamentals, and exploring backends &amp;
                databases. Whether you want to collaborate on a student build, share
                feedback, or just say hello, feel free to send a note.
              </p>

              {/* Direct Email Actions */}
              <div
                data-contact-reveal
                className="flex flex-wrap items-center gap-3"
              >
                <MagneticButton
                  href={`mailto:${PROFILE.links.email}`}
                  cursorLabel="MAIL"
                  className="rounded-full bg-[#f2efe9] px-5 py-3 sm:px-6 sm:py-3.5 font-mono text-xs font-medium tracking-[0.06em] text-[#060608] hover:bg-[#d4a373]"
                >
                  <Mail className="h-4 w-4" />
                  <span>{PROFILE.links.email}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </MagneticButton>

                <MagneticButton
                  onClick={handleCopyEmail}
                  cursorLabel={copied ? 'DONE' : 'COPY'}
                  className="rounded-full border border-white/20 bg-white/[0.03] px-5 py-3 sm:px-6 sm:py-3.5 font-mono text-xs tracking-[0.14em] text-[#f2efe9] uppercase hover:border-[#d4a373]/70 hover:text-[#d4a373]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#d4a373]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Email</span>
                    </>
                  )}
                </MagneticButton>
              </div>

              {/* GitHub & LinkedIn Cards */}
              <div
                data-contact-reveal
                className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
              >
                <SpotlightSurface className="group rounded-sm border border-white/12 bg-[#0c0c12]/90 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a373]/55">
                  <a
                    href={PROFILE.links.github}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor-label="OPEN"
                    className="flex items-center justify-between p-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f2efe9] group-hover:text-[#d4a373]">
                        <GitHubMark className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                          GitHub
                        </p>
                        <p className="font-sans text-sm font-medium text-[#f2efe9]">
                          {PROFILE.links.githubHandle}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-[#98938a] group-hover:text-[#d4a373]" />
                  </a>
                </SpotlightSurface>

                <SpotlightSurface className="group rounded-sm border border-white/12 bg-[#0c0c12]/90 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d4a373]/55">
                  <a
                    href={PROFILE.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor-label="EDITABLE"
                    className="flex items-center justify-between p-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f2efe9] group-hover:text-[#d4a373]">
                        <LinkedInMark className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#d4a373] uppercase">
                          LinkedIn • Editable
                        </p>
                        <p className="truncate font-sans text-xs sm:text-sm font-medium text-[#f2efe9]">
                          {PROFILE.links.linkedinLabel}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#98938a] group-hover:text-[#d4a373]" />
                  </a>
                </SpotlightSurface>
              </div>
            </div>

            {/* Right Column: Accessible Validated Contact Form */}
            <div data-contact-reveal className="lg:col-span-6">
              <SpotlightSurface className="rounded-sm border border-white/14 bg-[#0b0b10]/95 p-5 sm:p-8 shadow-2xl">
                {/* Corner reticles */}
                <span className="pointer-events-none absolute left-2 top-2 h-2 w-2 border-l border-t border-[#d4a373]/60" />
                <span className="pointer-events-none absolute right-2 top-2 h-2 w-2 border-r border-t border-[#d4a373]/60" />

                <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.2em] text-[#d4a373] uppercase">
                      DIRECT MESSAGE DISPATCH
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#f2efe9]">
                      Send a Note
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-3 py-1 font-mono text-[9px] tracking-[0.16em] text-[#e9c49a] uppercase">
                    Provider-Ready API
                  </span>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* Anti-spam honeypot (hidden from human visitors and screen readers) */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave this field empty</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={values.website}
                      onChange={(e) => handleFieldChange('website', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Name */}
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase"
                      >
                        Name <span className="text-[#d4a373]">*</span>
                      </label>
                      <input
                        id="contact-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Your name"
                        value={values.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.name)}
                        aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                        className={`w-full rounded-sm border bg-[#060609] px-3.5 py-2.5 font-sans text-sm text-[#f2efe9] placeholder:text-[#5d5a54] transition-colors focus:outline-none ${
                          fieldErrors.name
                            ? 'border-rose-400/70 focus:border-rose-400'
                            : 'border-white/14 focus:border-[#d4a373]'
                        }`}
                      />
                      {fieldErrors.name && (
                        <p
                          id="contact-name-error"
                          className="mt-1 font-mono text-[10px] text-rose-300"
                        >
                          {fieldErrors.name}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase"
                      >
                        Email <span className="text-[#d4a373]">*</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={values.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        aria-invalid={Boolean(fieldErrors.email)}
                        aria-describedby={
                          fieldErrors.email ? 'contact-email-error' : undefined
                        }
                        className={`w-full rounded-sm border bg-[#060609] px-3.5 py-2.5 font-sans text-sm text-[#f2efe9] placeholder:text-[#5d5a54] transition-colors focus:outline-none ${
                          fieldErrors.email
                            ? 'border-rose-400/70 focus:border-rose-400'
                            : 'border-white/14 focus:border-[#d4a373]'
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          id="contact-email-error"
                          className="mt-1 font-mono text-[10px] text-rose-300"
                        >
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase"
                    >
                      Subject <span className="text-[#d4a373]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      placeholder="Project idea, collaboration, or hello"
                      value={values.subject}
                      onChange={(e) => handleFieldChange('subject', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.subject)}
                      aria-describedby={
                        fieldErrors.subject ? 'contact-subject-error' : undefined
                      }
                      className={`w-full rounded-sm border bg-[#060609] px-3.5 py-2.5 font-sans text-sm text-[#f2efe9] placeholder:text-[#5d5a54] transition-colors focus:outline-none ${
                        fieldErrors.subject
                          ? 'border-rose-400/70 focus:border-rose-400'
                          : 'border-white/14 focus:border-[#d4a373]'
                      }`}
                    />
                    {fieldErrors.subject && (
                      <p
                        id="contact-subject-error"
                        className="mt-1 font-mono text-[10px] text-rose-300"
                      >
                        {fieldErrors.subject}
                      </p>
                    )}
                  </div>

                  {/* Message */}
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label
                        htmlFor="contact-message"
                        className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase"
                      >
                        Message <span className="text-[#d4a373]">*</span>
                      </label>
                      <span className="font-mono text-[10px] text-[#5d5a54] tabular-nums">
                        {values.message.length} / 2500
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={4}
                      required
                      placeholder="Tell me what you're working on or what you'd like to discuss..."
                      value={values.message}
                      onChange={(e) => handleFieldChange('message', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.message)}
                      aria-describedby={
                        fieldErrors.message ? 'contact-message-error' : undefined
                      }
                      className={`w-full resize-y rounded-sm border bg-[#060609] px-3.5 py-2.5 font-sans text-sm text-[#f2efe9] placeholder:text-[#5d5a54] transition-colors focus:outline-none ${
                        fieldErrors.message
                          ? 'border-rose-400/70 focus:border-rose-400'
                          : 'border-white/14 focus:border-[#d4a373]'
                      }`}
                    />
                    {fieldErrors.message && (
                      <p
                        id="contact-message-error"
                        className="mt-1 font-mono text-[10px] text-rose-300"
                      >
                        {fieldErrors.message}
                      </p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      data-cursor-label={isSubmitting ? 'WAIT' : 'SEND'}
                      className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#f2efe9] px-6 py-3.5 font-mono text-xs font-medium tracking-[0.16em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Sending Message...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Send Message</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Status Feedback Banner — clearly distinguishes Demo vs Live vs Error */}
                  {submissionResult && (
                    <div
                      role="status"
                      aria-live="polite"
                      className={`rounded-sm border p-4 text-xs leading-relaxed ${
                        submissionResult.mode === 'live'
                          ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-200'
                          : submissionResult.mode === 'demo'
                            ? 'border-[#d4a373]/50 bg-[#d4a373]/10 text-[#f2efe9]'
                            : 'border-rose-400/45 bg-rose-500/10 text-rose-200'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        {submissionResult.mode === 'live' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                        ) : submissionResult.mode === 'demo' ? (
                          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#d4a373]" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                        )}
                        <div className="space-y-2">
                          <p className="font-mono text-[10px] tracking-[0.16em] uppercase">
                            {submissionResult.mode === 'live'
                              ? `Delivered via ${submissionResult.provider || 'Email API'}`
                              : submissionResult.mode === 'demo'
                                ? 'Demo Mode — No Real Email Sent'
                                : 'Submission Failed'}
                          </p>
                          <p className="font-sans text-xs text-[#f2efe9]/90">
                            {submissionResult.message}
                          </p>
                          {submissionResult.mode === 'demo' && (
                            <a
                              href={mailtoFallbackHref}
                              className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#d4a373] underline underline-offset-4 hover:text-[#e9c49a]"
                            >
                              <span>Send directly via your email app instead</span>
                              <ArrowUpRight className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </SpotlightSurface>
            </div>
          </div>

          {/* Bottom Bar + Back To Top */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-mono text-[10px] tracking-[0.2em] text-[#98938a] uppercase">
            <span>
              © {CURRENT_YEAR} {PROFILE.name} • {PROFILE.education.institution}
            </span>
            <MagneticButton
              onClick={() => onNavigate('hero')}
              cursorLabel="TOP"
              className="rounded-full border border-white/15 px-4 py-2 text-[#f2efe9] hover:border-[#d4a373] hover:text-[#d4a373]"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </MagneticButton>
          </div>
        </div>
      </footer>
      </div>
    </section>
  )
}
