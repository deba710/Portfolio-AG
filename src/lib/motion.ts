/**
 * Unified motion tokens for smooth, restrained editorial choreography.
 * Every reveal stays subtle (16-28px vertical translation, crisp power3.out
 * / cubic-bezier(0.16, 1, 0.3, 1) deceleration) with full reduced-motion support.
 */

export const MOTION = {
  ease: {
    editorial: 'power3.out',
    dramatic: 'power4.out',
    smooth: 'power2.inOut',
    css: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  distance: {
    subtle: 16,
    standard: 24,
    emphasized: 28,
  },
  duration: {
    fast: 0.45,
    base: 0.72,
    slow: 0.92,
  },
  stagger: {
    tight: 0.05,
    normal: 0.08,
    relaxed: 0.12,
  },
} as const
