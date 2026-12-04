import React from 'react'

/**
 * Lightweight code-native CSS/SVG observatory eclipse and orbital drafting artwork
 * for the Hero cover banner. Marked decorative (aria-hidden) with GSAP hooks for
 * orbital draw-in, pointer-reactive eclipse/coordinate light, and orbital satellite.
 */
export const HeroCoverArtwork: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden bg-[#08080d]"
    >
      {/* Subtle cosmic obsidian gradient & copper/slate atmospheric fields */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 68% 95% at 72% 48%, rgba(212, 163, 115, 0.14), transparent 64%), radial-gradient(ellipse 55% 80% at 22% 28%, rgba(111, 134, 149, 0.11), transparent 62%), linear-gradient(180deg, #07070b 0%, #0b0b12 65%, #07070b 100%)',
        }}
      />

      {/* Fine technical blueprint grid */}
      <div
        className="absolute inset-0 opacity-65"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(242, 239, 233, 0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(242, 239, 233, 0.035) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
        }}
      />

      {/* Contained pointer coordinate illumination inside cover only (desktop fine-pointer) */}
      <div
        data-hero-cover-spot
        className="absolute inset-0 opacity-0 transition-opacity duration-300 motion-reduce:hidden"
        style={{
          background:
            'radial-gradient(240px circle at var(--cover-spot-x, 72%) var(--cover-spot-y, 48%), rgba(212, 163, 115, 0.13), rgba(111, 134, 149, 0.04) 45%, transparent 72%)',
        }}
      />

      {/* Orbital drafting arcs, eclipse, and integrated miniature satellite */}
      <svg
        data-hero-cover-parallax
        viewBox="0 0 1200 320"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full will-change-transform motion-reduce:transform-none"
      >
        <defs>
          <radialGradient id="heroEclipseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e9c49a" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#d4a373" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#060608" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="heroOrbitStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6f8695" stopOpacity="0.2" />
            <stop offset="52%" stopColor="#d4a373" stopOpacity="0.58" />
            <stop offset="100%" stopColor="#f2efe9" stopOpacity="0.16" />
          </linearGradient>
        </defs>

        {/* Primary elliptical orbit (supports draw-in reveal & satellite path) */}
        <ellipse
          data-hero-orbit-draw
          cx="760"
          cy="170"
          rx="510"
          ry="138"
          fill="none"
          stroke="url(#heroOrbitStroke)"
          strokeWidth="1.05"
          transform="rotate(-7 760 170)"
        />

        {/* Secondary dashed reference ellipse */}
        <ellipse
          data-hero-orbit-fade
          cx="760"
          cy="170"
          rx="360"
          ry="92"
          fill="none"
          stroke="#6f8695"
          strokeOpacity="0.28"
          strokeWidth="0.9"
          strokeDasharray="4 6"
          transform="rotate(5 760 170)"
        />

        {/* Inner calibrated circle arc */}
        <circle
          data-hero-orbit-draw
          cx="760"
          cy="170"
          r="215"
          fill="none"
          stroke="#d4a373"
          strokeOpacity="0.22"
          strokeWidth="0.85"
        />

        {/* Restrained celestial eclipse group (shifts subtly with cover pointer) */}
        <g data-hero-eclipse className="will-change-transform motion-reduce:transform-none">
          <circle cx="885" cy="148" r="118" fill="url(#heroEclipseGlow)" />
          <circle
            cx="885"
            cy="148"
            r="56"
            fill="#07070c"
            stroke="#d4a373"
            strokeOpacity="0.68"
            strokeWidth="1.2"
          />
          <circle
            cx="885"
            cy="148"
            r="72"
            fill="none"
            stroke="#e9c49a"
            strokeOpacity="0.24"
            strokeWidth="0.75"
          />
          <line
            x1="885"
            y1="42"
            x2="885"
            y2="256"
            stroke="#d4a373"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
          <line
            x1="778"
            y1="148"
            x2="992"
            y2="148"
            stroke="#d4a373"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
        </g>

        {/* Coordinate star markers */}
        <circle cx="290" cy="112" r="2.5" fill="#d4a373" fillOpacity="0.7" />
        <circle cx="430" cy="218" r="2" fill="#f2efe9" fillOpacity="0.45" />
        <circle cx="622" cy="86" r="2.2" fill="#6f8695" fillOpacity="0.75" />
        <circle cx="1062" cy="108" r="2.6" fill="#e9c49a" fillOpacity="0.65" />
        <circle cx="1018" cy="236" r="1.8" fill="#f2efe9" fillOpacity="0.4" />

        {/* Miniature architectural satellite traveling gently along primary orbit */}
        <g
          data-hero-satellite
          transform="translate(1070 232) rotate(-25)"
          className="will-change-transform"
        >
          {/* Short subtle orientation ring */}
          <circle r="11" fill="none" stroke="#d4a373" strokeOpacity="0.18" strokeWidth="0.7" />
          {/* Fine solar wing strut */}
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#6f8695" strokeOpacity="0.85" strokeWidth="1.15" />
          {/* Compact faceted craft body */}
          <polygon
            points="0,-5 4.2,0 0,5 -4.2,0"
            fill="#141520"
            stroke="#d4a373"
            strokeWidth="1"
          />
          {/* Leading beacon */}
          <circle data-hero-sat-beacon cx="0" cy="-5.5" r="1.65" fill="#e9c49a" fillOpacity="0.85" />
        </g>
      </svg>

      {/* Bottom edge scrim for crisp depth behind overlapping portrait */}
      <div
        className="absolute inset-x-0 bottom-0 h-16"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(6, 6, 8, 0.72) 100%)',
        }}
      />
    </div>
  )
}
