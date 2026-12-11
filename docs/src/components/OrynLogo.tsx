import * as React from 'react'

export interface OrynLogoProps {
  /** Square icon size in pixels. Defaults to 28. */
  size?: number
  className?: string
  'aria-hidden'?: boolean
}

/**
 * Architectural geometric monogram mark for ORYN UI.
 * Uses unique gradient IDs per instance to avoid SVG ID collisions.
 */
export function OrynLogo({ size = 28, className, 'aria-hidden': ariaHidden = true }: OrynLogoProps) {
  const uid = React.useId().replace(/:/g, '')
  const bgId = `${uid}-bg`
  const glowId = `${uid}-glow`
  const borderId = `${uid}-border`
  const arcPrimaryId = `${uid}-arc-p`
  const arcAccentId = `${uid}-arc-a`
  const coreId = `${uid}-core`

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#18181b" />
          <stop offset="1" stopColor="#09090b" />
        </linearGradient>
        <radialGradient id={glowId} cx="16" cy="16" r="14" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3b82f6" stopOpacity="0.18" />
          <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={borderId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#71717a" stopOpacity="0.65" />
          <stop offset="0.5" stopColor="#3f3f46" stopOpacity="0.5" />
          <stop offset="1" stopColor="#27272a" stopOpacity="0.7" />
        </linearGradient>
        <linearGradient id={arcPrimaryId} x1="7" y1="7" x2="20" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e4e4e7" />
        </linearGradient>
        <linearGradient id={arcAccentId} x1="12" y1="10" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="0.55" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#6366f1" />
        </linearGradient>
        <linearGradient id={coreId} x1="12.5" y1="12.5" x2="19.5" y2="19.5" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#93c5fd" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="31" height="31" rx="8" fill={`url(#${bgId})`} />
      <rect
        x="0.5"
        y="0.5"
        width="31"
        height="31"
        rx="8"
        fill={`url(#${glowId})`}
        stroke={`url(#${borderId})`}
        strokeWidth="1"
      />
      <path
        d="M8.63 21.16 A9 9 0 0 1 19.80 7.84"
        stroke={`url(#${arcPrimaryId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M23.37 10.84 A9 9 0 0 1 12.20 24.16"
        stroke={`url(#${arcAccentId})`}
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M16 12.6 L19.4 16 L16 19.4 L12.6 16 Z" fill={`url(#${coreId})`} />
    </svg>
  )
}

