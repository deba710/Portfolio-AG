import React, { useEffect, useRef } from 'react'
import { gsap, isMobileViewport, prefersReducedMotion, SplitText } from '../lib/gsap'
import { MOTION } from '../lib/motion'

interface RevealMaskProps {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
  perspective?: boolean
  triggerStart?: string
}

/**
 * Smooth dimensional entrance reveal combining opacity, vertical movement,
 * and subtle 3D perspective rotation when enabled.
 */
export const RevealMask: React.FC<RevealMaskProps> = ({
  children,
  className = '',
  delay = 0,
  y,
  perspective = true,
  triggerStart = 'top 86%',
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    const mobile = isMobileViewport()
    const offset = y ?? (mobile ? MOTION.distance.subtle : MOTION.distance.standard)

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        {
          y: offset,
          opacity: 0,
          ...(perspective && !mobile
            ? { rotationX: 5, transformPerspective: 1000, transformOrigin: '50% 100%' }
            : {}),
        },
        {
          y: 0,
          opacity: 1,
          ...(perspective && !mobile ? { rotationX: 0 } : {}),
          duration: MOTION.duration.base,
          delay,
          ease: MOTION.ease.editorial,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: triggerStart,
            once: true,
          },
        }
      )
    }, el)

    return () => ctx.revert()
  }, [delay, perspective, triggerStart, y])

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}

interface LineMaskHeadingProps {
  children: React.ReactNode
  className?: string
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div'
  immediate?: boolean
  delay?: number
  triggerStart?: string
}

/**
 * Editorial line-by-line mask reveal powered by GSAP SplitText.
 * Cleanly reverts SplitText wrappers on unmount and respects prefers-reduced-motion.
 */
export const LineMaskHeading: React.FC<LineMaskHeadingProps> = ({
  children,
  className = '',
  as = 'h2',
  immediate = false,
  delay = 0,
  triggerStart = 'top 86%',
}) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return

    let split: SplitText | null = null
    const ctx = gsap.context(() => {
      split = SplitText.create(el, {
        type: 'lines',
        mask: 'lines',
        linesClass: 'leading-mask-line',
      })

      const animVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration: MOTION.duration.slow,
        stagger: MOTION.stagger.normal,
        delay,
        ease: MOTION.ease.editorial,
        clearProps: 'transform,opacity',
      }

      if (!immediate) {
        animVars.scrollTrigger = {
          trigger: el,
          start: triggerStart,
          once: true,
        }
      }

      gsap.fromTo(split.lines, { yPercent: 105, opacity: 0 }, animVars)
    }, el)

    return () => {
      split?.revert()
      ctx.revert()
    }
  }, [delay, immediate, triggerStart])

  const Tag = as
  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} className={className}>
      {children}
    </Tag>
  )
}

interface HairlineDrawProps {
  className?: string
  triggerStart?: string
  origin?: 'left center' | 'center center' | 'right center'
}

/**
 * Architectural 1px divider that draws smoothly across as it enters the viewport.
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
          ease: MOTION.ease.editorial,
          clearProps: 'transform',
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
  tilt?: boolean
  maxTilt?: number
}

/**
 * Interactive 3D surface combining pointer-tracked copper specular sheen
 * with subtle, spring-smoothed 3D perspective tilt on fine-pointer desktops.
 * Automatically disables tilt on touch devices and prefers-reduced-motion.
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  as = 'div',
  tilt = false,
  maxTilt = 3.5,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const quickRxRef = useRef<gsap.QuickToFunc | null>(null)
  const quickRyRef = useRef<gsap.QuickToFunc | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !tilt || prefersReducedMotion() || isMobileViewport()) return
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!finePointer) return

    gsap.set(el, { transformPerspective: 1100, transformStyle: 'preserve-3d' })
    quickRxRef.current = gsap.quickTo(el, 'rotationX', {
      duration: 0.45,
      ease: 'power3.out',
    })
    quickRyRef.current = gsap.quickTo(el, 'rotationY', {
      duration: 0.45,
      ease: 'power3.out',
    })

    return () => {
      quickRxRef.current = null
      quickRyRef.current = null
      gsap.set(el, { clearProps: 'rotationX,rotationY,transformPerspective,transformStyle' })
    }
  }, [tilt])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el || e.pointerType !== 'mouse') return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    el.style.setProperty('--spot-x', `${x}px`)
    el.style.setProperty('--spot-y', `${y}px`)

    if (tilt && quickRxRef.current && quickRyRef.current) {
      const nx = x / Math.max(rect.width, 1) - 0.5
      const ny = y / Math.max(rect.height, 1) - 0.5
      quickRyRef.current(nx * maxTilt * 2)
      quickRxRef.current(-ny * maxTilt * 2)
    }
  }

  const handlePointerLeave = () => {
    if (quickRxRef.current && quickRyRef.current) {
      quickRxRef.current(0)
      quickRyRef.current(0)
    }
  }

  const Tag = as
  return (
    <Tag
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`spotlight-surface relative overflow-hidden ${className}`}
    >
      {children}
    </Tag>
  )
}
