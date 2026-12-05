import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { PROFILE } from '../../data/portfolio'
import { useBuildObservatory } from '../../hooks/useBuildObservatory'
import { prefersReducedMotion } from '../../lib/gsap'
import {
  buildGroundedLocalAnswer,
  CHAT_MAX_CHARS,
  checkPortfolioChatStatus,
  sendPortfolioChatMessage,
  type ChatActionLink,
  type ChatHistoryTurn,
} from '../../services/chatClient'
import { useCommandDeck } from '../commandDeck/useCommandDeck'

interface ChatBubble {
  id: string
  role: 'user' | 'assistant'
  content: string
  links?: ChatActionLink[]
  modeUsed?: 'ai' | 'local'
}

type OpeningPhase = 'connecting' | 'ready' | 'connect_error'

const SUGGESTED_QUESTIONS = [
  'What is Debangan learning right now?',
  'Tell me about his projects',
  'What technologies does he use?',
  'How can I contact him?',
]

const WELCOME_MESSAGE: ChatBubble = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I can answer questions about Debangan Bera's CSE studies, Java & web skills, GitHub projects, resume, and ways to get in touch.",
}

export const PortfolioChatbot: React.FC = () => {
  const location = useLocation()
  const navigate = useNavigate()
  const { repos } = useBuildObservatory()
  const { isOpen: isCommandDeckOpen, navigateToSection } = useCommandDeck()

  const [isOpen, setIsOpen] = useState(false)
  const [openingPhase, setOpeningPhase] = useState<OpeningPhase>('connecting')
  const [openingError, setOpeningError] = useState<string | null>(null)
  const [messages, setMessages] = useState<ChatBubble[]>([WELCOME_MESSAGE])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorState, setErrorState] = useState<{
    message: string
    failedQuestion: string
  } | null>(null)
  const [detectedMode, setDetectedMode] = useState<'local' | 'ai'>('local')

  const launcherRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const sendingLockRef = useRef(false)
  const initializedRef = useRef(false)
  const idCounterRef = useRef(1)
  const openSessionIdRef = useRef(0)

  const hideFloatingLauncher =
    isCommandDeckOpen || location.pathname === '/resume'

  // Auto-focus chat input once the ready chat panel is active
  useEffect(() => {
    if (!isOpen || openingPhase !== 'ready') return
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isOpen, openingPhase])

  // Keep latest message scrolled into view inside the chat list
  useEffect(() => {
    if (!isOpen || openingPhase !== 'ready') return
    messagesEndRef.current?.scrollIntoView({ block: 'end' })
  }, [isOpen, openingPhase, messages, isLoading, errorState])

  if (hideFloatingLauncher) {
    return null
  }

  const nextId = (prefix: string) => `${prefix}-${idCounterRef.current++}`

  const runOpeningSequence = async () => {
    const mySessionId = ++openSessionIdRef.current
    setOpeningPhase('connecting')
    setOpeningError(null)

    const minDelayMs = prefersReducedMotion() ? 0 : 280
    const [status] = await Promise.all([
      checkPortfolioChatStatus(),
      minDelayMs > 0
        ? new Promise<void>((resolve) => window.setTimeout(resolve, minDelayMs))
        : Promise.resolve(),
    ])

    if (openSessionIdRef.current !== mySessionId) return

    if (!status.ok) {
      setOpeningPhase('connect_error')
      setOpeningError(
        status.error || 'Could not prepare the portfolio guide right now.'
      )
      return
    }

    setDetectedMode(status.mode)
    initializedRef.current = true
    setOpeningPhase('ready')
  }

  const handleOpen = () => {
    setIsOpen(true)
    if (initializedRef.current) {
      setOpeningPhase('ready')
      return
    }
    void runOpeningSequence()
  }

  const handleClose = () => {
    openSessionIdRef.current++
    setIsOpen(false)
    window.requestAnimationFrame(() => {
      launcherRef.current?.focus({ preventScroll: true })
    })
  }

  const handleRestart = () => {
    if (sendingLockRef.current) return
    setMessages([WELCOME_MESSAGE])
    setInputValue('')
    setErrorState(null)
    inputRef.current?.focus({ preventScroll: true })
  }

  const handleActionLinkClick = (link: ChatActionLink) => {
    if (link.to.startsWith('/#')) {
      const sectionId = link.to.slice(2)
      if (location.pathname === '/' && navigateToSection(sectionId)) {
        return
      }
      navigate('/', { state: { scrollTo: sectionId } })
      return
    }
    navigate(link.to)
  }

  const submitQuestion = async (rawQuestion: string, appendUserBubble = true) => {
    const trimmed = rawQuestion.trim()
    if (!trimmed || sendingLockRef.current) return

    if (trimmed.length > CHAT_MAX_CHARS) {
      setErrorState({
        message: `Please keep your question under ${CHAT_MAX_CHARS} characters.`,
        failedQuestion: trimmed,
      })
      return
    }

    sendingLockRef.current = true
    setErrorState(null)

    const historyBefore: ChatHistoryTurn[] = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, content: m.content }))

    if (appendUserBubble) {
      setMessages((prev) => [
        ...prev,
        { id: nextId('user'), role: 'user', content: trimmed },
      ])
      setInputValue('')
    }

    setIsLoading(true)
    try {
      const res = await sendPortfolioChatMessage(trimmed, historyBefore, repos)
      if (!res.ok || res.mode === 'error') {
        setErrorState({
          message: res.reply,
          failedQuestion: trimmed,
        })
        return
      }

      const resolvedMode: 'ai' | 'local' = res.mode === 'ai' ? 'ai' : 'local'
      setDetectedMode(resolvedMode)
      setMessages((prev) => [
        ...prev,
        {
          id: nextId('assistant'),
          role: 'assistant',
          content: res.reply,
          links: res.links,
          modeUsed: resolvedMode,
        },
      ])
    } finally {
      sendingLockRef.current = false
      setIsLoading(false)
    }
  }

  const handleLocalFallbackOnError = () => {
    if (!errorState) return
    const grounded = buildGroundedLocalAnswer(errorState.failedQuestion, repos)
    setErrorState(null)
    setDetectedMode('local')
    setMessages((prev) => [
      ...prev,
      {
        id: nextId('assistant'),
        role: 'assistant',
        content: grounded.reply,
        links: grounded.links,
        modeUsed: 'local',
      },
    ])
  }

  const hasUserMessages = messages.some((m) => m.role === 'user')
  const isUniverseMobile = location.pathname === '/universe'

  return (
    <div
      className={`no-print fixed bottom-4 right-4 z-[640] sm:bottom-6 sm:right-6 ${
        isUniverseMobile && !isOpen ? 'hidden md:block' : ''
      }`}
    >
      {!isOpen ? (
        <button
          ref={launcherRef}
          type="button"
          onClick={handleOpen}
          aria-label="Ask about Debangan"
          aria-haspopup="dialog"
          aria-expanded={false}
          data-cursor-label="ASK"
          className="group relative flex h-14 w-14 items-center justify-center rounded-full p-0 transition-transform duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060608] sm:h-16 sm:w-16 motion-reduce:transition-none motion-reduce:active:scale-100"
        >
          {/* Thin observatory orbit ring with subtle idle drift */}
          <svg
            aria-hidden="true"
            viewBox="0 0 80 80"
            className="ask-orbit-idle pointer-events-none absolute -inset-1.5 h-[calc(100%+12px)] w-[calc(100%+12px)] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          >
            <circle
              cx="40"
              cy="40"
              r="37"
              fill="none"
              stroke="#d4a373"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="16 6 4 6"
            />
            <circle cx="40" cy="3" r="2.2" fill="#e9c49a" />
          </svg>

          {/* Circular portrait avatar + high-contrast lower ASK band (clear of face) */}
          <span className="relative h-full w-full overflow-hidden rounded-full border-2 border-[#d4a373]/75 bg-[#0a0a0f] shadow-[0_14px_34px_rgba(0,0,0,0.78)] transition-colors duration-200 group-hover:border-[#e9c49a] motion-reduce:transition-none">
            {PROFILE.portrait.imageUrl && (
              <>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 34%, rgba(212, 163, 115, 0.22), #0a0a0f 75%)',
                  }}
                />
                <img
                  src={PROFILE.portrait.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="relative h-full w-full object-cover"
                  style={{ objectFit: 'cover', objectPosition: '50% 15%' }}
                />
              </>
            )}

            <span
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 flex h-[30%] items-center justify-center border-t border-[#d4a373]/55 bg-[#060608]/92 font-mono text-[9.5px] font-bold tracking-[0.2em] text-[#f2efe9] transition-colors group-hover:bg-[#d4a373] group-hover:text-[#060608] sm:text-[10px]"
            >
              ASK
            </span>
          </span>

          {/* Restrained copper observatory status dot */}
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-[#d4a373] ring-2 ring-[#060608]"
          />
        </button>
      ) : (
        <section
          role="dialog"
          aria-label="Ask about Debangan"
          data-lenis-prevent
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              handleClose()
            }
          }}
          className="command-deck-panel flex w-[min(calc(100vw-1.5rem),380px)] max-h-[min(74vh,520px)] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0b0b10] text-[#f2efe9] shadow-[0_24px_72px_rgba(0,0,0,0.82)]"
        >
          {/* Subtle top copper hairline */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-r from-transparent via-[#d4a373]/55 to-transparent"
          />

          {/* Chat Panel Header */}
          <header className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#0d0d14] px-4 py-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-sm font-semibold tracking-tight text-[#f2efe9]">
                  Ask about Debangan
                </h2>
                {openingPhase === 'ready' && (
                  <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#e9c49a] uppercase">
                    {detectedMode === 'ai' ? 'AI Assistant' : 'Portfolio Guide • Local'}
                  </span>
                )}
              </div>
              <p className="mt-1 font-sans text-[11.5px] leading-snug text-[#98938a]">
                Answers questions about Debangan’s studies, skills, projects, and contact info.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {openingPhase === 'ready' && (
                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={isLoading}
                  aria-label="Restart conversation"
                  title="Restart conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.03] text-[#98938a] transition-colors hover:border-[#d4a373]/50 hover:text-[#f2efe9] disabled:opacity-45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close chat panel"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-white/[0.03] text-[#c8c2b8] transition-colors hover:border-[#d4a373]/50 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Branded Opening / Loading Phase */}
          {openingPhase === 'connecting' && (
            <div
              role="status"
              aria-live="polite"
              data-chat-opening="true"
              className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center"
            >
              <div className="relative flex h-20 w-20 items-center justify-center">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 88 88"
                  className="ask-orbit-fast absolute inset-0 h-full w-full"
                >
                  <circle
                    cx="44"
                    cy="44"
                    r="40"
                    fill="none"
                    stroke="#d4a373"
                    strokeOpacity="0.24"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M 44 4 A 40 40 0 0 1 84 44"
                    fill="none"
                    stroke="#e9c49a"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="84" cy="44" r="2.6" fill="#d4a373" />
                </svg>

                <div className="relative h-14 w-14 overflow-hidden rounded-full border border-[#d4a373]/60 bg-[#0a0a0f]">
                  {PROFILE.portrait.imageUrl && (
                    <img
                      src={PROFILE.portrait.imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="h-full w-full object-cover"
                      style={{ objectFit: 'cover', objectPosition: '50% 15%' }}
                    />
                  )}
                </div>
              </div>

              <p className="mt-4 font-mono text-xs tracking-[0.16em] text-[#e9c49a] uppercase">
                Preparing your guide…
              </p>
              <p className="mt-1.5 max-w-[240px] font-sans text-xs text-[#98938a]">
                Connecting to Debangan’s verified portfolio details.
              </p>
            </div>
          )}

          {/* Opening Connection Error Phase */}
          {openingPhase === 'connect_error' && (
            <div
              role="alert"
              className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-rose-400/40 bg-rose-500/10 text-rose-300">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mt-3 font-sans text-xs leading-relaxed text-[#f2efe9]">
                {openingError || 'Unable to connect to the portfolio guide.'}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => void runOpeningSequence()}
                  className="rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#f2efe9] uppercase hover:border-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={() => {
                    initializedRef.current = true
                    setDetectedMode('local')
                    setOpeningError(null)
                    setOpeningPhase('ready')
                  }}
                  className="rounded-full border border-[#d4a373]/45 bg-[#d4a373]/15 px-4 py-1.5 font-mono text-[10px] tracking-[0.12em] text-[#e9c49a] uppercase hover:bg-[#d4a373]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                >
                  Use local guide
                </button>
              </div>
            </div>
          )}

          {/* Active Chat Stream & Form */}
          {openingPhase === 'ready' && (
            <>
              <div
                data-lenis-prevent
                aria-live="polite"
                className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-3.5"
              >
                {messages.map((msg) => {
                  const isUser = msg.role === 'user'
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-xl px-3.5 py-2.5 font-sans text-xs leading-relaxed sm:text-[13px] ${
                          isUser
                            ? 'border border-[#d4a373]/40 bg-[#d4a373]/14 text-[#f2efe9]'
                            : 'border border-white/10 bg-[#12121a] text-[#d8d3ca]'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.content}</p>

                        {msg.links && msg.links.length > 0 && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/8 pt-2">
                            {msg.links.map((link) =>
                              link.external ? (
                                <a
                                  key={`${msg.id}-${link.to}`}
                                  href={link.to}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-[#e9c49a] transition-colors hover:border-[#d4a373] hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                                </a>
                              ) : (
                                <button
                                  key={`${msg.id}-${link.to}`}
                                  type="button"
                                  onClick={() => handleActionLinkClick(link)}
                                  className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-[#e9c49a] transition-colors hover:border-[#d4a373] hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                                >
                                  <span>{link.label}</span>
                                  <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                                </button>
                              )
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}

                {/* Suggested Prompts */}
                {!hasUserMessages && !isLoading && (
                  <div className="space-y-1.5 pt-1">
                    <p className="font-mono text-[9.5px] tracking-[0.16em] text-[#98938a] uppercase">
                      Suggested questions
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_QUESTIONS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void submitQuestion(q, true)}
                          className="rounded-lg border border-white/12 bg-white/[0.03] px-2.5 py-1.5 text-left font-sans text-[11.5px] text-[#d8d3ca] transition-colors hover:border-[#d4a373]/55 hover:bg-[#d4a373]/10 hover:text-[#f2efe9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Compact Thinking / Typing Indicator inside Conversation */}
                {isLoading && (
                  <div className="flex items-start" aria-label="Assistant is thinking">
                    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#12121a] px-3.5 py-2.5 font-mono text-[11px] text-[#98938a]">
                      <span className="inline-flex items-center gap-1" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#d4a373] animate-pulse" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#e9c49a] animate-pulse [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#6f8695] animate-pulse [animation-delay:300ms]" />
                      </span>
                      <span>Thinking…</span>
                    </div>
                  </div>
                )}

                {/* Readable Reply Error State with Retry + Local Answer fallback */}
                {errorState && !isLoading && (
                  <div
                    role="alert"
                    className="space-y-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-100"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300"
                        aria-hidden="true"
                      />
                      <p className="font-sans leading-snug">{errorState.message}</p>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => void submitQuestion(errorState.failedQuestion, false)}
                        className="rounded-full border border-white/20 bg-white/[0.06] px-3 py-1 font-mono text-[10px] tracking-[0.1em] text-[#f2efe9] uppercase hover:border-[#d4a373] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                      >
                        Retry
                      </button>
                      <button
                        type="button"
                        onClick={handleLocalFallbackOnError}
                        className="rounded-full border border-[#d4a373]/45 bg-[#d4a373]/15 px-3 py-1 font-mono text-[10px] tracking-[0.1em] text-[#e9c49a] uppercase hover:bg-[#d4a373]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                      >
                        Use local answer
                      </button>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Form Footer */}
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void submitQuestion(inputValue, true)
                }}
                className="border-t border-white/10 bg-[#08080c] p-3"
              >
                <div className="flex items-center gap-2 rounded-xl border border-white/14 bg-[#060609] pl-3 pr-1.5 py-1.5 focus-within:border-[#d4a373]">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    maxLength={CHAT_MAX_CHARS}
                    onChange={(e) => {
                      setInputValue(e.target.value)
                      if (errorState && e.target.value.trim().length > 0) {
                        setErrorState(null)
                      }
                    }}
                    placeholder="Ask about skills, projects, or contact..."
                    aria-label="Ask a question about Debangan"
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent font-sans text-xs text-[#f2efe9] placeholder:text-[#8b857c] focus:outline-none sm:text-[13px]"
                  />
                  <button
                    type="submit"
                    disabled={isLoading || inputValue.trim().length === 0}
                    aria-label="Send message"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2efe9] text-[#060608] transition-colors hover:bg-[#d4a373] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                {inputValue.length > 420 && (
                  <p className="mt-1 text-right font-mono text-[9.5px] text-[#98938a] tabular-nums">
                    {inputValue.length} / {CHAT_MAX_CHARS}
                  </p>
                )}
              </form>
            </>
          )}
        </section>
      )}
    </div>
  )
}
