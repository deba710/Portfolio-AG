import React, { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'

interface PreloaderProps {
  onComplete: () => void
}

export const Preloader: React.FC<PreloaderProps> = ({ onComplete }) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const sliceLeftRef = useRef<HTMLDivElement>(null)
  const sliceCenterRef = useRef<HTMLDivElement>(null)
  const sliceRightRef = useRef<HTMLDivElement>(null)
  const metaRef = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const counter = { val: 0 }
    const tl = gsap.timeline({
      onComplete: () => {
        onCompleteRef.current()
      },
    })

    tl.to(counter, {
      val: 100,
      duration: 0.78,
      ease: 'power2.inOut',
      onUpdate: () => {
        setProgress(Math.round(counter.val))
      },
    })
      .to(
        metaRef.current,
        {
          opacity: 0,
          y: -14,
          duration: 0.25,
          ease: 'power2.in',
        },
        '+=0.05'
      )
      // Echo the signature three unequal vertical fragments on initial reveal
      .to(
        sliceLeftRef.current,
        {
          yPercent: -108,
          xPercent: -6,
          rotation: -3,
          duration: 0.72,
          ease: 'power4.inOut',
        },
        'split'
      )
      .to(
        sliceCenterRef.current,
        {
          yPercent: -115,
          duration: 0.82,
          ease: 'power4.inOut',
        },
        'split+=0.05'
      )
      .to(
        sliceRightRef.current,
        {
          yPercent: -112,
          xPercent: 6,
          rotation: 3.5,
          duration: 0.76,
          ease: 'power4.inOut',
        },
        'split+=0.02'
      )

    return () => {
      tl.kill()
    }
  }, [])

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[9000] pointer-events-auto overflow-hidden"
    >
      {/* 3 unequal vertical curtain fragments matching our signature aesthetic */}
      <div
        ref={sliceLeftRef}
        className="absolute inset-0 bg-[#07070a]"
        style={{
          clipPath:
            'polygon(0% 0%, 29% 0%, 26% 24%, 31% 52%, 25% 78%, 28% 100%, 0% 100%)',
        }}
      />
      <div
        ref={sliceCenterRef}
        className="absolute inset-0 bg-[#09090d]"
        style={{
          clipPath:
            'polygon(29% 0%, 72% 0%, 69% 21%, 74% 48%, 68% 76%, 71% 100%, 28% 100%, 25% 78%, 31% 52%, 26% 24%)',
        }}
      />
      <div
        ref={sliceRightRef}
        className="absolute inset-0 bg-[#07070a]"
        style={{
          clipPath:
            'polygon(72% 0%, 100% 0%, 100% 100%, 71% 100%, 68% 76%, 74% 48%, 69% 21%)',
        }}
      />

      <div
        ref={metaRef}
        className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10 md:p-14"
      >
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.22em] text-[#98938a] uppercase">
          <span>DEBANGAN BERA</span>
          <span>B.TECH CSE // FIEM</span>
        </div>

        <div className="flex items-end justify-between border-t border-white/10 pt-6">
          <div>
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#d4a373] uppercase mb-2">
              INITIALIZING EXPERIENCE
            </p>
            <p className="font-display text-lg sm:text-xl tracking-tight text-[#f2efe9]">
              Kinetic Portfolio Archive
            </p>
          </div>
          <div className="font-mono text-4xl sm:text-6xl font-light tracking-tighter text-[#f2efe9] tabular-nums">
            {String(progress).padStart(2, '0')}
            <span className="text-[#d4a373] text-xl sm:text-2xl ml-1">%</span>
          </div>
        </div>
      </div>
    </div>
  )
}
