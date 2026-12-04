import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowUpRight,
  Loader2,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react'
import { useBuildObservatory } from '../../hooks/useBuildObservatory'
import {
  buildGroundedLocalAnswer,
  CHAT_MAX_CHARS,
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
  const idCounterRef = useRef(1)

  const hideFloatingLauncher =
    isCommandDeckOpen || location.pathname === '/resume'

  // Auto-focus input cleanly when opened
  useEffect(() => {
    if (!isOpen) return
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [isOpen])

  // Keep latest message scrolled into view inside the chat list
  useEffect(() => {
    if (!isOpen) return
    messagesEndRef.current?.scrollIntoView({ block: 'end' })
  }, [isOpen, messages, isLoading, errorState])

  if (hideFloatingLauncher) {
    return null
  }

  const nextId = (prefix: string) => `${prefix}-${idCounterRef.current++}`

  const handleClose = () => {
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
          onClick={() => setIsOpen(true)}
          aria-label="Open Ask Debangan portfolio chat"
          aria-haspopup="dialog"
          aria-expanded={false}
          data-cursor-label="CHAT"
          className="group inline-flex items-center gap-2 rounded-full border border-[#d4a373]/45 bg-[#0b0b10]/92 px-3.5 py-2.5 font-mono text-[11px] tracking-[0.12em] text-[#f2efe9] uppercase shadow-[0_12px_34px_rgba(0,0,0,0.65)] backdrop-blur-md transition-colors hover:border-[#d4a373] hover:bg-[#12121a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373]"
        >
          <span className="relative flex h-2 w-2 items-center justify-center">
            <span className="h-2 w-2 rounded-full bg-[#d4a373]" />
          </span>
          <MessageSquare className="h-3.5 w-3.5 text-[#d4a373]" aria-hidden="true" />
          <span>Ask Debangan</span>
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
                <span className="rounded-full border border-[#d4a373]/35 bg-[#d4a373]/10 px-2 py-0.5 font-mono text-[9px] tracking-[0.12em] text-[#e9c49a] uppercase">
                  {detectedMode === 'ai' ? 'AI Assistant' : 'Portfolio Guide • Local'}
                </span>
              </div>
              <p className="mt-1 font-sans text-[11.5px] leading-snug text-[#98938a]">
                Answers questions about Debangan’s studies, skills, projects, and contact info.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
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

          {/* Scrollable Message Stream */}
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

            {/* Suggested Prompts cleanly tucked under greeting */}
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

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#12121a] px-3.5 py-2.5 font-mono text-[11px] text-[#98938a]">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-[#d4a373] motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Checking portfolio notes...</span>
                </div>
              </div>
            )}

            {/* Readable Error State with Retry + Local Answer fallback */}
            {errorState && !isLoading && (
              <div
                role="alert"
                className="space-y-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-100"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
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
        </section>
      )}
    </div>
  )
}
