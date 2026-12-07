import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUp,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  FileText,
  Info,
  Loader2,
  Mail,
  Send,
} from 'lucide-react'
import { MagneticButton } from '../components/MagneticButton'
import {
  HairlineDraw,
  SpotlightSurface,
} from '../components/MotionPrimitives'
import { NAV_CHAPTERS, PROFILE } from '../data/portfolio'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { ANIMATION_TIMINGS } from '../lib/motion'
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

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const mobile = isMobileViewport()
    const headings = section.querySelectorAll<HTMLElement>('[data-contact-heading]')
    const details = section.querySelectorAll<HTMLElement>('[data-contact-detail]')
    const fields = section.querySelectorAll<HTMLElement>('[data-contact-field]')
    const submitBtn = section.querySelector<HTMLElement>('[data-contact-submit]')
    const allTargets = [
      ...Array.from(headings),
      ...Array.from(details),
      ...Array.from(fields),
      submitBtn,
    ].filter(Boolean) as HTMLElement[]

    if (!allTargets.length) return

    if (reduced) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          allTargets,
          { opacity: 0 },
          {
            opacity: 1,
            duration: ANIMATION_TIMINGS.contact.reducedFadeDuration,
            ease: 'power2.out',
            clearProps: 'opacity,willChange',
            scrollTrigger: {
              trigger: section,
              start: ANIMATION_TIMINGS.contact.triggerStart,
              once: true,
            },
          }
        )
      }, section)
      return () => ctx.revert()
    }

    const dist = mobile
      ? ANIMATION_TIMINGS.contact.distanceMobile
      : ANIMATION_TIMINGS.contact.distanceDesktop

    const ctx = gsap.context(() => {
      gsap.set(allTargets, { willChange: 'transform, opacity' })

      const tl = gsap.timeline({
        defaults: { ease: ANIMATION_TIMINGS.contact.ease },
        scrollTrigger: {
          trigger: section,
          start: ANIMATION_TIMINGS.contact.triggerStart,
          once: true,
        },
        onComplete: () => {
          gsap.set(allTargets, { clearProps: 'transform,opacity,willChange' })
        },
      })

      // 1. Heading reveals first
      if (headings.length) {
        tl.fromTo(
          headings,
          { opacity: 0, y: dist },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.contact.headingDuration,
            stagger: 0.07,
          },
          0
        )
      }

      // 2. Contact details, social cards & form card header stagger in
      if (details.length) {
        tl.fromTo(
          details,
          { opacity: 0, y: dist },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.contact.itemDuration,
            stagger: ANIMATION_TIMINGS.contact.detailStagger,
          },
          0.18
        )
      }

      // 3. Individual form fields rise sequentially
      if (fields.length) {
        tl.fromTo(
          fields,
          { opacity: 0, y: dist },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.contact.itemDuration,
            stagger: ANIMATION_TIMINGS.contact.fieldStagger,
          },
          0.34
        )
      }

      // 4. Submit button reveals last
      if (submitBtn) {
        tl.fromTo(
          submitBtn,
          { opacity: 0, y: dist },
          {
            opacity: 1,
            y: 0,
            duration: ANIMATION_TIMINGS.contact.itemDuration,
          },
          0.62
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

  const inputBaseClass =
    'w-full rounded-lg border bg-[#060609] px-3.5 py-2.5 font-sans text-sm text-[#f2efe9] placeholder:text-[#8b857c] transition-colors focus:outline-none'

  const showVerifiedLinkedIn = !PROFILE.links.linkedinIsPlaceholder

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-label="Contact Debangan Bera"
      className="relative border-t border-white/8 bg-[#050507] editorial-grid-bg px-5 pb-10 pt-24 sm:px-8 sm:pb-12 sm:pt-28 md:px-12 lg:px-16 xl:px-24"
    >
      {/* Restrained Atmospheric Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 20% 24%, rgba(212, 163, 115, 0.08), transparent 48%), radial-gradient(circle at 82% 72%, rgba(111, 134, 149, 0.065), transparent 48%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl space-y-12">
        {/* Top Metadata Bar */}
        <div>
          <div
            data-contact-heading
            className="flex flex-wrap items-center justify-between gap-2 pb-4 font-mono text-[10px] sm:text-[11px] tracking-[0.22em] text-[#98938a] uppercase"
          >
            <span className="text-[#d4a373]">06 // EPILOGUE &amp; CONTACT</span>
            <span>OPEN TO LEARNING, COLLABORATIONS &amp; CONVERSATIONS</span>
          </div>
          <HairlineDraw className="h-px w-full bg-white/10" />
        </div>

        {/* Main 2-Column Editorial Grid */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Column: Heading, Intro, Email & Social Links */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div>
              <p
                data-contact-heading
                className="font-mono text-[10px] sm:text-[11px] tracking-[0.24em] text-[#d4a373] uppercase mb-3"
              >
                Get In Touch
              </p>

              <h2
                data-contact-heading
                className="font-display font-extrabold uppercase leading-[0.92] tracking-[-0.035em] text-[#f2efe9]"
              >
                <span
                  className="block"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.6rem)' }}
                >
                  LET&apos;S CREATE
                </span>
                <span
                  className="block text-[#d4a373]"
                  style={{ fontSize: 'clamp(2rem, 4vw, 3.6rem)' }}
                >
                  SOMETHING.
                </span>
              </h2>

              <p
                data-contact-heading
                className="mt-3 font-serif italic text-2xl sm:text-3xl text-[#f2efe9]/90"
              >
                Have an idea? Let&apos;s talk.
              </p>
            </div>

            <p
              data-contact-detail
              className="max-w-xl font-sans text-sm sm:text-[15.5px] leading-relaxed text-[#98938a]"
            >
              I&apos;m a first-year B.Tech CSE student at{' '}
              <span className="text-[#f2efe9]">{PROFILE.education.institution}</span>
              —actively learning Java, web fundamentals, and exploring backends &amp;
              databases. Whether you want to collaborate on a student build, share feedback,
              or just say hello, feel free to send a note.
            </p>

            {/* Direct Email Actions */}
            <div data-contact-detail className="flex flex-wrap items-center gap-3">
              <MagneticButton
                href={`mailto:${PROFILE.links.email}`}
                cursorLabel="MAIL"
                className="group rounded-full bg-[#f2efe9] px-5 py-3 sm:px-6 sm:py-3.5 font-mono text-xs font-medium tracking-[0.06em] text-[#060608] hover:bg-[#d4a373]"
              >
                <Mail className="h-4 w-4" />
                <span>{PROFILE.links.email}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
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

              <Link
                to="/resume"
                data-cursor-label="CV"
                className="inline-flex items-center gap-2 rounded-full border border-[#d4a373]/45 bg-[#d4a373]/10 px-5 py-3 sm:px-5 sm:py-3.5 font-mono text-xs tracking-[0.14em] text-[#e9c49a] uppercase transition-colors hover:border-[#d4a373] hover:bg-[#d4a373]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <FileText className="h-4 w-4 text-[#d4a373]" aria-hidden="true" />
                <span>Resume</span>
              </Link>
            </div>

            {/* GitHub & Resume / Verified LinkedIn Cards */}
            <div
              data-contact-detail
              className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
            >
              <SpotlightSurface tilt maxTilt={2.6} className="group rounded-xl border border-white/12 bg-[#0b0b10]/95 transition-[border-color] duration-300 ease-[var(--ease-editorial)] hover:border-[#d4a373]/55">
                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor-label="OPEN"
                  className="flex items-center justify-between p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f2efe9] transition-colors group-hover:border-[#d4a373]/40 group-hover:text-[#d4a373]">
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
                  <ArrowUpRight className="h-4 w-4 text-[#98938a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d4a373] motion-reduce:transform-none" />
                </a>
              </SpotlightSurface>

              {showVerifiedLinkedIn ? (
                <SpotlightSurface tilt maxTilt={2.6} className="group rounded-xl border border-white/12 bg-[#0b0b10]/95 transition-[border-color] duration-300 ease-[var(--ease-editorial)] hover:border-[#d4a373]/55">
                  <a
                    href={PROFILE.links.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor-label="OPEN"
                    className="flex items-center justify-between p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f2efe9] transition-colors group-hover:border-[#d4a373]/40 group-hover:text-[#d4a373]">
                        <LinkedInMark className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                          LinkedIn
                        </p>
                        <p className="truncate font-sans text-xs sm:text-sm font-medium text-[#f2efe9]">
                          {PROFILE.links.linkedinLabel}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#98938a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d4a373] motion-reduce:transform-none" />
                  </a>
                </SpotlightSurface>
              ) : (
                <SpotlightSurface tilt maxTilt={2.6} className="group rounded-xl border border-white/12 bg-[#0b0b10]/95 transition-[border-color] duration-300 ease-[var(--ease-editorial)] hover:border-[#d4a373]/55">
                  <Link
                    to="/resume"
                    data-cursor-label="CV"
                    className="flex items-center justify-between p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.03] text-[#f2efe9] transition-colors group-hover:border-[#d4a373]/40 group-hover:text-[#d4a373]">
                        <FileText className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-[#d4a373] uppercase">
                          Printable Resume
                        </p>
                        <p className="truncate font-sans text-xs sm:text-sm font-medium text-[#f2efe9]">
                          ATS View &amp; A4 PDF
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#98938a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#d4a373] motion-reduce:transform-none" />
                  </Link>
                </SpotlightSurface>
              )}
            </div>
          </div>

          {/* Right Column: Accessible Validated Contact Form */}
          <div className="lg:col-span-6">
            <SpotlightSurface tilt maxTilt={1.2} className="rounded-2xl border border-white/12 bg-[#0a0a0f]/95 p-5 sm:p-8 shadow-2xl">
              <div data-contact-detail className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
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
                {/* Anti-spam honeypot */}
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
                  <div data-contact-field>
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
                      className={`${inputBaseClass} ${
                        fieldErrors.name
                          ? 'border-rose-400/70 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                          : 'border-white/14 focus:border-[#d4a373] focus:ring-1 focus:ring-[#d4a373]/25'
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
                  <div data-contact-field>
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
                      className={`${inputBaseClass} ${
                        fieldErrors.email
                          ? 'border-rose-400/70 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                          : 'border-white/14 focus:border-[#d4a373] focus:ring-1 focus:ring-[#d4a373]/25'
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
                <div data-contact-field>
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
                    className={`${inputBaseClass} ${
                      fieldErrors.subject
                        ? 'border-rose-400/70 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                        : 'border-white/14 focus:border-[#d4a373] focus:ring-1 focus:ring-[#d4a373]/25'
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
                <div data-contact-field>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="contact-message"
                      className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase"
                    >
                      Message <span className="text-[#d4a373]">*</span>
                    </label>
                    <span className="font-mono text-[10px] text-[#98938a] tabular-nums">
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
                    className={`${inputBaseClass} resize-y ${
                      fieldErrors.message
                        ? 'border-rose-400/70 focus:border-rose-400 focus:ring-1 focus:ring-rose-400/30'
                        : 'border-white/14 focus:border-[#d4a373] focus:ring-1 focus:ring-[#d4a373]/25'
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
                <div data-contact-submit className="pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    data-cursor-label={isSubmitting ? 'WAIT' : 'SEND'}
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#f2efe9] px-6 py-3.5 font-mono text-xs font-medium tracking-[0.16em] text-[#060608] uppercase transition-colors hover:bg-[#d4a373] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Status Feedback Banner */}
                {submissionResult && (
                  <div
                    role="status"
                    aria-live="polite"
                    className={`rounded-lg border p-4 text-xs leading-relaxed ${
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
                            className="editorial-link inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-[#d4a373] hover:text-[#e9c49a]"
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

        {/* Sophisticated Editorial Footer */}
        <footer className="border-t border-white/10 pt-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="font-display text-sm font-bold tracking-[0.12em] text-[#f2efe9] uppercase">
                {PROFILE.name}
              </p>
              <p className="font-mono text-[10px] tracking-[0.18em] text-[#98938a] uppercase">
                © {CURRENT_YEAR} • {PROFILE.education.institution}
              </p>
            </div>

            <nav
              aria-label="Footer chapter navigation"
              className="flex flex-wrap items-center gap-4 font-mono text-[10px] tracking-[0.16em] text-[#98938a] uppercase"
            >
              {NAV_CHAPTERS.slice(1).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="editorial-link transition-colors hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  {item.label}
                </button>
              ))}
              <Link
                to="/resume"
                className="editorial-link text-[#d4a373] transition-colors hover:text-[#e9c49a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                Resume
              </Link>
            </nav>

            <MagneticButton
              onClick={() => onNavigate('hero')}
              cursorLabel="TOP"
              className="group self-start sm:self-auto rounded-full border border-white/15 px-4 py-2 font-mono text-[10px] tracking-[0.16em] text-[#f2efe9] uppercase hover:border-[#d4a373] hover:text-[#d4a373]"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transform-none" />
            </MagneticButton>
          </div>
        </footer>
      </div>
    </section>
  )
}
