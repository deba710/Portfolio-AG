import React, { useRef, useEffect } from 'react'
import { gsap, prefersReducedMotion } from '../lib/gsap'

interface MagneticButtonProps {
  children: React.ReactNode
  className?: string
  href?: string
  target?: string
  rel?: string
  onClick?: (e: React.MouseEvent<HTMLElement>) => void
  strength?: number
  cursorLabel?: string
  ariaLabel?: string
  type?: 'button' | 'submit' | 'reset'
}

export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  href,
  target,
  rel,
  onClick,
  strength = 0.28,
  cursorLabel,
  ariaLabel,
  type = 'button',
}) => {
  const elRef = useRef<HTMLAnchorElement & HTMLButtonElement>(null)
  const innerRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = elRef.current
    const inner = innerRef.current
    if (!el || !inner || prefersReducedMotion()) return

    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!hasFinePointer) return

    const xTo = gsap.quickTo(el, 'x', { duration: 0.55, ease: 'power3.out' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.55, ease: 'power3.out' })
    const innerXTo = gsap.quickTo(inner, 'x', { duration: 0.45, ease: 'power3.out' })
    const innerYTo = gsap.quickTo(inner, 'y', { duration: 0.45, ease: 'power3.out' })

    const handleMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const relX = e.clientX - (rect.left + rect.width / 2)
      const relY = e.clientY - (rect.top + rect.height / 2)
      xTo(relX * strength)
      yTo(relY * strength)
      innerXTo(relX * (strength * 0.45))
      innerYTo(relY * (strength * 0.45))
    }

    const handleLeave = () => {
      xTo(0)
      yTo(0)
      innerXTo(0)
      innerYTo(0)
    }

    el.addEventListener('mousemove', handleMove)
    el.addEventListener('mouseleave', handleLeave)

    return () => {
      el.removeEventListener('mousemove', handleMove)
      el.removeEventListener('mouseleave', handleLeave)
    }
  }, [strength])

  const commonProps = {
    ref: elRef,
    className: `inline-flex items-center justify-center relative transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4a373] ${className}`,
    onClick,
    'data-cursor-label': cursorLabel,
    'aria-label': ariaLabel,
  }

  if (href) {
    return (
      <a {...commonProps} href={href} target={target} rel={rel}>
        <span ref={innerRef} className="inline-flex items-center gap-2.5 pointer-events-none">
          {children}
        </span>
      </a>
    )
  }

  return (
    <button {...commonProps} type={type}>
      <span ref={innerRef} className="inline-flex items-center gap-2.5 pointer-events-none">
        {children}
      </span>
    </button>
  )
}
