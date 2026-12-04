import React, { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

interface SectionEntryHoldProps {
  id?: string
  anchorId?: string
  tearVh?: number
  zIndex?: number
  overlapSelf?: boolean
  children: React.ReactNode
  className?: string
  /** If true, this section stays at height 100+tearVh and acts as the final resting screen */
  isTerminalSection?: boolean
}

/**
 * Holds a section's opening 100vh composition pinned directly underneath the
 * previous section while its three fragments tear apart (`tearVh` vh of scroll),
 * then seamlessly unpins into normal vertical flow as soon as the tear completes.
 */
export const SectionEntryHold: React.FC<SectionEntryHoldProps> = ({
  id,
  anchorId,
  tearVh = 90,
  zIndex,
  overlapSelf = true,
  children,
  className = '',
  isTerminalSection = false,
}) => {
  const outerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const outer = outerRef.current
    const content = contentRef.current
    if (!outer || !content) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        content,
        {
          scale: 0.945,
          filter: 'brightness(0.62)',
        },
        {
          scale: 1,
          filter: 'brightness(1)',
          ease: 'power2.out',
          scrollTrigger: {
            trigger: outer,
            start: 'top top',
            end: () => `+=${(window.innerHeight * tearVh) / 100}`,
            scrub: 0.65,
            invalidateOnRefresh: true,
          },
        }
      )
    }, outer)

    return () => ctx.revert()
  }, [reduced, tearVh])

  if (reduced) {
    return (
      <div id={id} className={`relative w-full ${className}`} style={{ zIndex }}>
        <div className="relative min-h-screen w-full">{children}</div>
      </div>
    )
  }

  return (
    <div
      ref={outerRef}
      id={id}
      data-entry-tear-vh={tearVh}
      className={`relative w-full ${className}`}
      style={{
        height: `${100 + tearVh}vh`,
        ...(overlapSelf ? { marginTop: `-${100 + tearVh}vh` } : {}),
        ...(zIndex !== undefined ? { zIndex } : {}),
      }}
    >
      {/* Anchor target positioned right when incoming fragment tear completes */}
      {(anchorId || id) && (
        <span
          data-section-anchor={anchorId || id}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 block h-px w-px"
          style={{ top: `${tearVh}vh` }}
        />
      )}
      <div
        ref={contentRef}
        className={`sticky top-0 w-full overflow-hidden ${
          isTerminalSection ? 'min-h-screen' : 'h-screen'
        }`}
      >
        {children}
      </div>
    </div>
  )
}


