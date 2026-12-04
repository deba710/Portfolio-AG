import { useEffect, type RefObject } from 'react'
import { gsap, isMobileViewport, prefersReducedMotion, ScrollTrigger } from './gsap'

gsap.registerPlugin(ScrollTrigger)

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

/**
 * Scroll-linked Fibonacci golden-angle word dispersion triggered cleanly
 * during the exit window of a section (45% -> 75% scroll progress).
 */
export function useFibonacciExit(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const section = sectionRef.current
    if (!section || prefersReducedMotion()) return

    const mobile = isMobileViewport()

    const ctx = gsap.context(() => {
      const words = gsap.utils.toArray<HTMLElement>(
        section.querySelectorAll('.fib-word')
      )

      if (!words.length) return

      const screenDistance =
        Math.hypot(window.innerWidth, window.innerHeight) * (mobile ? 0.55 : 0.85)

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: '46% top',
          end: '76% top',
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })

      words.forEach((word, index) => {
        const angle = index * GOLDEN_ANGLE
        const radius = screenDistance + Math.sqrt(index + 1) * (mobile ? 18 : 34)

        const x = Math.cos(angle) * radius
        const y = Math.sin(angle) * radius

        timeline.to(
          word,
          {
            keyframes: [
              {
                x: x * 0.25,
                y: y * 0.25,
                rotation: (index % 2 ? 1 : -1) * 20,
              },
              {
                x,
                y,
                rotation: (index % 2 ? 1 : -1) * 85,
              },
            ],
            opacity: 0,
            scale: 0.2,
            ...(mobile ? {} : { filter: 'blur(6px)' }),
            ease: 'none',
            duration: 1,
          },
          index * 0.005
        )
      })
    }, section)

    return () => ctx.revert()
  }, [sectionRef])
}
