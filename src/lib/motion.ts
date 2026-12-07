/**
 * Unified motion & animation timing configuration.
 * Adjust durations, staggers, translation distances, and easings here.
 */
export const MOTION = {
  ease: {
    editorial: 'power3.out',
    dramatic: 'power4.out',
    smooth: 'power2.inOut',
    css: 'cubic-bezier(0.22, 1, 0.36, 1)',
  },
  distance: {
    subtle: 14,
    standard: 22,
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

export const ANIMATION_TIMINGS = {
  loader: {
    sessionKey: 'db_portfolio_intro_seen_v1',
    strokeDuration: 1.25,
    fillDuration: 0.5,
    totalWaitMs: 2250,
    exitDuration: 0.62,
    failsafeMs: 3600,
    reducedFadeMs: 180,
    ease: 'power3.out',
    exitEase: 'power3.inOut',
  },
  hero: {
    ease: 'power3.out',
    nameDuration: 0.56,
    nameStagger: 0.09,
    itemDuration: 0.5,
    itemStagger: 0.11,
    portraitDuration: 0.7,
    distanceDesktop: 16,
    distanceMobile: 10,
    reducedFadeDuration: 0.22,
  },
  skills: {
    ease: 'power3.out',
    triggerStart: 'top 80%',
    headingDuration: 0.5,
    cardDuration: 0.45,
    cardStagger: 0.06,
    distanceDesktop: 20,
    distanceMobile: 12,
    initialScale: 0.97,
    reducedFadeDuration: 0.22,
  },
  contact: {
    ease: 'power3.out',
    triggerStart: 'top 80%',
    headingDuration: 0.55,
    detailStagger: 0.08,
    fieldStagger: 0.075,
    itemDuration: 0.52,
    distanceDesktop: 18,
    distanceMobile: 11,
    reducedFadeDuration: 0.22,
  },
} as const
