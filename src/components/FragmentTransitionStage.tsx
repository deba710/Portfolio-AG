import React, { useEffect, useRef } from 'react'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import type { FragmentPolygons } from '../lib/fragments'

interface FragmentTransitionStageProps {
  /** Total runway height in vh units = 100 + preTearVh + tearVh */
  preTearVh: number
  tearVh: number
  preset: FragmentPolygons
  zIndex: number
  className?: string
  /** Optional callback to add extra scroll-scrubbed animations inside the pre-tear phase */
  onSetupTimeline?: (tl: gsap.core.Timeline, refs: {
    stageEl: HTMLDivElement
    intactEl: HTMLDivElement
    preTearDuration: number
    tearDuration: number
  }) => void
  /** Render the 100vh composition. isReplica=true renders inside the 3 clipped fragments. */
  renderStage: (isReplica: boolean) => React.ReactNode
}

/**
 * Sticky 100vh viewport stage that stays intact and interactive during `preTearVh`,
 * then fractures seamlessly into THREE unequal, jagged vertical fragments moving
 * toward upper-left, upper-center, and upper-right as scroll progresses across `tearVh`.
 */
export const FragmentTransitionStage: React.FC<FragmentTransitionStageProps> = ({
  preTearVh,
  tearVh,
  preset,
  zIndex,
  className = '',
  onSetupTimeline,
  renderStage,
}) => {
  const runwayRef = useRef<HTMLDivElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const intactRef = useRef<HTMLDivElement>(null)
  const fragmentsWrapRef = useRef<HTMLDivElement>(null)
  const fragLeftRef = useRef<HTMLDivElement>(null)
  const fragCenterRef = useRef<HTMLDivElement>(null)
  const fragRightRef = useRef<HTMLDivElement>(null)
  const seamGlowRef = useRef<SVGSVGElement>(null)

  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (reduced) return

    const runway = runwayRef.current
    const sticky = stickyRef.current
    const intact = intactRef.current
    const fragmentsWrap = fragmentsWrapRef.current
    const fragLeft = fragLeftRef.current
    const fragCenter = fragCenterRef.current
    const fragRight = fragRightRef.current
    const seamGlow = seamGlowRef.current

    if (
      !runway ||
      !sticky ||
      !intact ||
      !fragmentsWrap ||
      !fragLeft ||
      !fragCenter ||
      !fragRight
    ) {
      return
    }

    const mobile = isMobileViewport()

    const ctx = gsap.context(() => {
      const totalScrollSpan = Math.max(preTearVh + tearVh, 1)
      const preRatio = preTearVh / totalScrollSpan
      const tearRatio = tearVh / totalScrollSpan

      // Reset initial visual state cleanly
      gsap.set(fragmentsWrap, { autoAlpha: 0 })
      gsap.set(intact, { autoAlpha: 1, pointerEvents: 'auto' })
      gsap.set([fragLeft, fragCenter, fragRight], {
        x: 0,
        y: 0,
        rotation: 0,
        rotateY: 0,
        scale: 1,
        opacity: 1,
      })
      if (seamGlow) {
        gsap.set(seamGlow, { opacity: 0 })
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: runway,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.75,
          invalidateOnRefresh: true,
        },
      })

      // Allow section-specific choreography (e.g., Hero Vortex or About Word Scrub)
      // to run inside the pre-tear portion of the exact same timeline!
      if (onSetupTimeline) {
        onSetupTimeline(tl, {
          stageEl: sticky,
          intactEl: intact,
          preTearDuration: preRatio,
          tearDuration: tearRatio,
        })
      } else {
        // Reserve pre-tear duration if no custom pre-tear timeline was attached
        tl.to({}, { duration: preRatio })
      }

      // Ensure seam flash primes slightly before tear onset
      const tearStart = preRatio
      if (seamGlow) {
        tl.to(
          seamGlow,
          {
            opacity: 0.9,
            duration: tearRatio * 0.14,
            ease: 'power2.out',
          },
          Math.max(0, tearStart - tearRatio * 0.08)
        ).to(
          seamGlow,
          {
            opacity: 0,
            duration: tearRatio * 0.25,
            ease: 'power2.in',
          },
          tearStart + tearRatio * 0.14
        )
      }

      // At the exact start of the tear, swap single interactive layer -> 3 clipped fragments
      tl.set(
        intact,
        {
          autoAlpha: 0,
          pointerEvents: 'none',
        },
        tearStart
      ).set(
        fragmentsWrap,
        {
          autoAlpha: 1,
        },
        tearStart
      )

      // Animate THREE unequal vertical fragments in three distinct directions,
      // speeds, rotations, and 3D depth to reveal the next section underneath.
      tl.to(
        fragLeft,
        {
          xPercent: mobile ? -16 : -24,
          yPercent: -108,
          rotation: mobile ? -5.5 : -9.5,
          rotateY: mobile ? 0 : -11,
          scale: 0.9,
          opacity: 0.08,
          duration: tearRatio * 0.92,
          ease: 'power2.inOut',
        },
        tearStart
      )
        .to(
          fragCenter,
          {
            xPercent: mobile ? 1.5 : 3,
            yPercent: -96,
            rotation: mobile ? 1.8 : 3.2,
            scale: 1.05,
            opacity: 0.05,
            duration: tearRatio * 0.98,
            ease: 'power1.inOut',
          },
          tearStart + tearRatio * 0.06
        )
        .to(
          fragRight,
          {
            xPercent: mobile ? 18 : 26,
            yPercent: -118,
            rotation: mobile ? 6.5 : 11.5,
            rotateY: mobile ? 0 : 12,
            scale: 0.87,
            opacity: 0.06,
            duration: tearRatio * 0.88,
            ease: 'power2.inOut',
          },
          tearStart + tearRatio * 0.03
        )
        .set(
          sticky,
          {
            pointerEvents: 'none',
          },
          tearStart + tearRatio * 0.98
        )
    }, runway)

    return () => ctx.revert()
  }, [onSetupTimeline, preTearVh, reduced, tearVh])

  if (reduced) {
    return (
      <div className={`relative w-full ${className}`} style={{ zIndex }}>
        <div className="relative min-h-screen w-full overflow-hidden">
          {renderStage(false)}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={runwayRef}
      className={`relative w-full ${className}`}
      style={{
        height: `${100 + preTearVh + tearVh}vh`,
        zIndex,
      }}
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen w-full overflow-visible"
        style={{ perspective: '1400px' }}
      >
        {/* Intact interactive primary layer */}
        <div ref={intactRef} className="absolute inset-0 h-full w-full overflow-hidden">
          {renderStage(false)}
        </div>

        {/* Three unequal vertical torn fragments */}
        <div
          ref={fragmentsWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          style={{ perspective: '1400px' }}
        >
          {/* Fragment 1: Left (~25-33% asymmetrical width) -> moves upper-left */}
          <div
            ref={fragLeftRef}
            className="fragment-layer absolute inset-0 h-full w-full overflow-hidden"
            style={{ clipPath: preset.left }}
          >
            {renderStage(true)}
            <div className="pointer-events-none absolute inset-0 border-r border-white/10 opacity-40" />
          </div>

          {/* Fragment 2: Center (~38-48% asymmetrical width) -> moves upper-center */}
          <div
            ref={fragCenterRef}
            className="fragment-layer absolute inset-0 h-full w-full overflow-hidden"
            style={{ clipPath: preset.center }}
          >
            {renderStage(true)}
          </div>

          {/* Fragment 3: Right (~27-31% asymmetrical width) -> moves upper-right */}
          <div
            ref={fragRightRef}
            className="fragment-layer absolute inset-0 h-full w-full overflow-hidden"
            style={{ clipPath: preset.right }}
          >
            {renderStage(true)}
          </div>
        </div>

        {/* Razor-sharp fracture seam light flash just before fragments separate */}
        <svg
          ref={seamGlowRef}
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-30 h-full w-full opacity-0"
        >
          <path
            d={preset.seamLeftPath}
            fill="none"
            stroke="rgba(212, 163, 115, 0.72)"
            strokeWidth="0.22"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={preset.seamRightPath}
            fill="none"
            stroke="rgba(242, 239, 233, 0.55)"
            strokeWidth="0.18"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  )
}
