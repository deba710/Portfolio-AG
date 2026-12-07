import React, { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap'
import { ANIMATION_TIMINGS } from '../lib/motion'

interface PageLoaderProps {
  onComplete: () => void
}

function readSessionFlag(key: string): boolean {
  try {
    return window.sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function writeSessionFlag(key: string): void {
  try {
    window.sessionStorage.setItem(key, '1')
  } catch {
    // Ignore storage errors (private browsing / disabled storage)
  }
}

/**
 * Full-screen brand preloader (~2.85s):
 * - SVG stroke draw of Debangan Bera's "DB" monogram, then solid fill reveal
 * - Synced thin copper progress bar (transform: scaleX) and 0->100 mono counter
 * - Smooth clip-path curtain exit revealing the Hero with zero layout jump
 * - Locks body scroll while active and enforces a hard failsafe timeout
 * - Runs once per session via sessionStorage and respects prefers-reduced-motion
 */
export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const overlayRef = useRef<HTMLDivElement>(null)
  const strokeDRef = useRef<SVGPathElement>(null)
  const strokeBRef = useRef<SVGPathElement>(null)
  const fillGroupRef = useRef<SVGGElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [counter, setCounter] = useState(() => (prefersReducedMotion() ? 100 : 0))
  const [shouldRender, setShouldRender] = useState(() => {
    if (typeof window === 'undefined') return false
    return !readSessionFlag(ANIMATION_TIMINGS.loader.sessionKey)
  })
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    if (!shouldRender) {
      if (!completedRef.current) {
        completedRef.current = true
        onCompleteRef.current()
      }
      return
    }

    const overlay = overlayRef.current
    const strokeD = strokeDRef.current
    const strokeB = strokeBRef.current
    const fillGroup = fillGroupRef.current
    const progressBar = progressBarRef.current
    if (!overlay) return

    const reduced = prefersReducedMotion()
    const previousHtmlOverflow = document.documentElement.style.overflow
    const previousBodyOverflow = document.body.style.overflow
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'

    const restoreOverflow = () => {
      document.documentElement.style.overflow = previousHtmlOverflow
      document.body.style.overflow = previousBodyOverflow
    }

    const finishLoader = () => {
      if (completedRef.current) return
      completedRef.current = true
      writeSessionFlag(ANIMATION_TIMINGS.loader.sessionKey)
      restoreOverflow()
      setShouldRender(false)
      onCompleteRef.current()
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh()
      })
    }

    // Hard failsafe ensures the loader can never remain stuck
    const failsafeTimer = window.setTimeout(
      finishLoader,
      ANIMATION_TIMINGS.loader.failsafeMs
    )

    if (reduced) {
      gsap.set(overlay, { opacity: 1 })
      const reducedTween = gsap.to(overlay, {
        opacity: 0,
        duration: ANIMATION_TIMINGS.loader.reducedFadeMs / 1000,
        delay: 0.08,
        ease: 'power2.out',
        onComplete: finishLoader,
      })

      return () => {
        window.clearTimeout(failsafeTimer)
        reducedTween.kill()
        restoreOverflow()
      }
    }

    const ctx = gsap.context(() => {
      const paths = [strokeD, strokeB].filter(Boolean) as SVGPathElement[]
      paths.forEach((pathEl) => {
        const len = pathEl.getTotalLength()
        gsap.set(pathEl, {
          strokeDasharray: len,
          strokeDashoffset: len,
        })
      })

      if (fillGroup) {
        gsap.set(fillGroup, { opacity: 0 })
      }
      if (progressBar) {
        gsap.set(progressBar, { scaleX: 0, transformOrigin: 'left center' })
      }

      const counterState = { val: 0 }
      const totalFillAndStrokeSec = ANIMATION_TIMINGS.loader.totalWaitMs / 1000

      const tl = gsap.timeline({
        onComplete: () => {
          window.clearTimeout(failsafeTimer)
          finishLoader()
        },
      })

      // 1. SVG stroke animation drawing "D" and "B"
      tl.to(
        paths,
        {
          strokeDashoffset: 0,
          duration: ANIMATION_TIMINGS.loader.strokeDuration,
          stagger: 0.22,
          ease: ANIMATION_TIMINGS.loader.ease,
        },
        0.12
      )

      // 2. Smooth 0 -> 100 progress bar + counter synced across wait phase
      tl.to(
        counterState,
        {
          val: 100,
          duration: totalFillAndStrokeSec - 0.15,
          ease: 'power2.inOut',
          onUpdate: () => {
            setCounter(Math.round(counterState.val))
          },
        },
        0.1
      )

      if (progressBar) {
        tl.to(
          progressBar,
          {
            scaleX: 1,
            duration: totalFillAndStrokeSec - 0.15,
            ease: 'power2.inOut',
          },
          0.1
        )
      }

      // 3. Monogram fill fades cleanly in after stroke finishes
      if (fillGroup) {
        tl.to(
          fillGroup,
          {
            opacity: 1,
            duration: ANIMATION_TIMINGS.loader.fillDuration,
            ease: 'power2.out',
          },
          1.3
        )
      }

      // 4. Smooth upward clip-path curtain wipe revealing Hero cleanly
      tl.to(
        overlay,
        {
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: ANIMATION_TIMINGS.loader.exitDuration,
          ease: ANIMATION_TIMINGS.loader.exitEase,
          onStart: () => {
            overlay.style.pointerEvents = 'none'
          },
        },
        totalFillAndStrokeSec
      )
    }, overlay)

    return () => {
      window.clearTimeout(failsafeTimer)
      ctx.revert()
      restoreOverflow()
    }
  }, [shouldRender])

  if (!shouldRender) return null

  return (
    <div
      ref={overlayRef}
      data-page-loader="active"
      role="status"
      aria-live="polite"
      aria-label="Loading Debangan Bera portfolio"
      className="fixed inset-0 z-[950] flex flex-col items-center justify-center bg-[#060608] px-6 text-[#f2efe9]"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
    >
      {/* Drawn-on "DB." SVG Monogram matching observatory copper palette */}
      <div className="flex flex-col items-center">
        <svg
          viewBox="0 0 180 96"
          aria-hidden="true"
          className="h-20 w-36 sm:h-24 sm:w-44 overflow-visible"
        >
          {/* Solid fill group (fades in once stroke draw completes) */}
          <g ref={fillGroupRef} opacity={0}>
            {/* D solid fill */}
            <path
              d="M 18 16 H 46 C 67 16 79 29 79 48 C 79 67 67 80 46 80 H 18 Z M 31 28 V 68 H 45 C 58 68 65 60 65 48 C 65 36 58 28 45 28 Z"
              fill="#f2efe9"
              fillRule="evenodd"
            />
            {/* B solid fill */}
            <path
              d="M 96 16 H 126 C 141 16 149 23 149 33 C 149 41 144 46 137 48 C 146 50 152 56 152 65 C 152 75 143 80 127 80 H 96 Z M 109 27 V 43 H 124 C 132 43 136 39 136 35 C 136 30 132 27 124 27 Z M 109 53 V 69 H 126 C 134 69 139 65 139 61 C 139 56 134 53 126 53 Z"
              fill="#f2efe9"
              fillRule="evenodd"
            />
            {/* Observatory copper punctuation dot */}
            <circle cx="164" cy="73" r="5.5" fill="#d4a373" />
          </g>

          {/* Architectural stroke outline */}
          <path
            ref={strokeDRef}
            d="M 24 22 H 45 C 62 22 72 32 72 48 C 72 64 62 74 45 74 H 24 Z"
            fill="none"
            stroke="#d4a373"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            ref={strokeBRef}
            d="M 102 22 V 74 H 126 C 138 74 145 69 145 61 C 145 53 138 48 126 48 H 102 M 102 48 H 124 C 135 48 142 42 142 35 C 142 27 135 22 124 22 H 102"
            fill="none"
            stroke="#d4a373"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <p className="mt-4 font-mono text-[10px] tracking-[0.26em] text-[#98938a] uppercase">
          Debangan Bera
        </p>

        {/* Thin copper progress bar + 0->100 counter */}
        <div className="mt-7 w-52 sm:w-64 space-y-2">
          <div className="h-[1.5px] w-full overflow-hidden rounded-full bg-white/12">
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#d4a373]"
            />
          </div>
          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase tabular-nums">
            <span className="text-[#98938a]">Loading</span>
            <span className="text-[#d4a373]">{String(counter).padStart(2, '0')}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
