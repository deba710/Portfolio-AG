import React, { useEffect, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

export const CustomCursor: React.FC = () => {
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState<string>('')
  const [active, setActive] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasFinePointer) return

    document.body.classList.add('has-custom-cursor')

    const ring = ringRef.current
    const dot = dotRef.current
    if (!ring || !dot) return

    const ringX = gsap.quickTo(ring, 'x', { duration: 0.35, ease: 'power3.out' })
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.35, ease: 'power3.out' })
    const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power2.out' })
    const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power2.out' })

    const onMove = (e: MouseEvent) => {
      if (!visible) setVisible(true)
      ringX(e.clientX)
      ringY(e.clientY)
      dotX(e.clientX)
      dotY(e.clientY)

      const target = (e.target as HTMLElement | null)?.closest(
        '[data-cursor-label], a, button, [role="button"]'
      ) as HTMLElement | null

      if (target) {
        const customLabel = target.getAttribute('data-cursor-label') || ''
        setLabel(customLabel)
        setActive(true)
      } else {
        setLabel('')
        setActive(false)
      }
    }

    const onLeave = () => setVisible(false)
    const onEnter = () => setVisible(true)
    const onScroll = () => {
      setLabel('')
      setActive(false)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('mouseleave', onLeave)
    document.addEventListener('mouseenter', onEnter)

    return () => {
      document.body.classList.remove('has-custom-cursor')
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('mouseleave', onLeave)
      document.removeEventListener('mouseenter', onEnter)
    }
  }, [visible])

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`no-print pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 flex items-center justify-center ${
          !visible ? 'opacity-0' : 'opacity-100'
        } ${
          label
            ? 'h-16 w-16 border-[#d4a373]/70 bg-[#d4a373]/15 backdrop-blur-xs'
            : active
              ? 'h-10 w-10 border-[#f2efe9]/60 bg-[#f2efe9]/5'
              : 'h-7 w-7 border-[#f2efe9]/30 bg-transparent'
        }`}
      >
        {label && (
          <span className="font-mono text-[9px] tracking-[0.18em] text-[#f2efe9] uppercase">
            {label}
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`no-print pointer-events-none fixed left-0 top-0 z-[9999] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#d4a373] transition-opacity duration-200 ${
          !visible || label ? 'opacity-0' : 'opacity-90'
        } h-1.5 w-1.5`}
      />
    </>
  )
}
