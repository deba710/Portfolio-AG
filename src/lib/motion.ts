/**
 * Shared motion tokens and ScrollTrigger presets to keep animation cadence,
 * easing, and distances consistent across every section of the portfolio.
 */

export const MOTION = {
  ease: {
    editorial: 'power3.out',
    dramatic: 'power4.out',
    smooth: 'power2.inOut',
  },
  duration: {
    fast: 0.45,
    base: 0.75,
    slow: 1.0,
  },
  stagger: {
    tight: 0.04,
    normal: 0.08,
    relaxed: 0.12,
  },
} as const
