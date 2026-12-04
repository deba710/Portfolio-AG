import React, { useEffect, useRef } from 'react'
import { gsap, isMobileViewport, prefersReducedMotion } from '../lib/gsap'
import { MOTION } from '../lib/motion'

interface RevealMaskProps {
  children: React.ReactNode
  className?: string
  delay?: number
  direction?: 'up' | 'left' | 'right'
  blur?: boolean
  triggerStart?: string
}

/**
 * Reusable clip-path + subtle blur-to-focus reveal synchronized with ScrollTrigger.
 * Falls back cleanly to immediate visibility under prefers-reduced-motion.
 */
export const RevealMask: React.FC<RevealMaskProps> = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  blur = true,
  triggerStart = 'top 86%',
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    const mobile = isMobileViewport()
    const fromOffset =
      direction === 'up'
        ? { y: mobile ? 14 : 24, x: 0 }
        : direction === 'left'
          ? { x: mobile ? 16 : 28, y: 0 }
          : { x: mobile ? -16 : -28, y: 0 }

    const fromClip =
      direction === 'up'
        ? 'inset(0% 0% 100% 0%)'
        : direction === 'left'
          ? 'inset(0% 100% 0% 0%)'
          : 'inset(0% 0% 0% 100%)'

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          ...fromOffset,
          opacity: 0,
          clipPath: mobile ? 'none' : fromClip,
          ...(blur && !mobile ? { filter: 'blur(5px)' } : {}),
        },
        {
          x: 0,
          y: 0,
          opacity: 1,
          clipPath: mobile ? 'none' : 'inset(0% 0% 0% 0%)',
          ...(blur && !mobile ? { filter: 'blur(0px)' } : {}),
          duration: MOTION.duration.base,
          delay,
          ease: MOTION.ease.editorial,
          clearProps: 'clipPath,filter,transform',
          scrollTrigger: {
            trigger: el,
            start: triggerStart,
            once: true,
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [blur, delay, direction, triggerStart])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface HairlineDrawProps {
  className?: string
  triggerStart?: string
  origin?: 'left center' | 'center center' | 'right center'
}

/**
 * Architectural 1px divider that draws smoothly across as it enters viewport.
 */
export const HairlineDraw: React.FC<HairlineDrawProps> = ({
  className = 'h-px w-full bg-white/10',
  triggerStart = 'top 90%',
  origin = 'left center',
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { scaleX: 0, transformOrigin: origin },
        {
          scaleX: 1,
          duration: MOTION.duration.slow,
          ease: MOTION.ease.dramatic,
          scrollTrigger: {
            trigger: el,
            start: triggerStart,
            once: true,
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [origin, triggerStart])

  return <div ref={ref} className={className} aria-hidden="true" />
}

interface SpotlightSurfaceProps {
  children: React.ReactNode
  className?: string
  as?: 'div' | 'article'
}

/**
 * Interactive dark surface with restrained pointer-tracked copper radial highlight.
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  as = 'div',
}) => {
  const ref = useRef<HTMLDivElement>(null)

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`)
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`)
  }

  const Tag = as
  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      className={`spotlight-surface relative overflow-hidden ${className}`}
    >
      {children}
    </Tag>
  )
}
