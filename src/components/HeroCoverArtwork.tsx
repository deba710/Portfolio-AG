import React from 'react'
import observatoryCover from '../assets/observatory-cover.jpg'

/**
 * Custom observatory cover image paired with subtle dark readability scrims
 * and contained desktop pointer highlight. Marked decorative so screen readers
 * skip straight to Debangan's profile identity.
 */
export const HeroCoverArtwork: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#07070b]"
    >
      <img
        src={observatoryCover}
        alt=""
        width={1920}
        height={620}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        data-hero-cover-parallax
        className="h-full w-full scale-[1.03] object-cover object-[76%_46%] sm:object-[68%_46%] md:object-[50%_46%] will-change-transform motion-reduce:scale-100 motion-reduce:transform-none"
      />

      {/* Restrained vignette for crisp contrast behind portrait, badge, and cover edges */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(6, 6, 8, 0.42) 0%, rgba(6, 6, 8, 0.08) 48%, rgba(6, 6, 8, 0.22) 100%), linear-gradient(180deg, rgba(6, 6, 8, 0.14) 0%, transparent 45%, rgba(6, 6, 8, 0.72) 100%)',
        }}
      />

      {/* Contained pointer coordinate illumination inside cover only (desktop fine-pointer) */}
      <div
        data-hero-cover-spot
        className="absolute inset-0 opacity-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          background:
            'radial-gradient(240px circle at var(--cover-spot-x, 72%) var(--cover-spot-y, 48%), rgba(212, 163, 115, 0.11), rgba(111, 134, 149, 0.03) 48%, transparent 74%)',
        }}
      />
    </div>
  )
}
