import * as React from "react"

/**
 * Hand-made SVG illustration for the landing hero.
 * Chosen over a raster screenshot: ~3 KB minified, scales losslessly at every
 * breakpoint, inherits theme tokens via currentColor — no extra asset, no
 * next/image fetch cost. Decorative only (aria-hidden).
 */
export function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 480 360"
      role="img"
      aria-hidden="true"
      className="h-auto w-full max-w-md text-foreground"
      fill="none"
    >
      {/* storefront backdrop panel */}
      <rect x="24" y="40" width="432" height="280" rx="16" fill="var(--card)" stroke="var(--border)" />
      {/* awning */}
      <path
        d="M48 88h384v24c-16 0-24-8-32-8s-16 8-32 8-24-8-32-8-16 8-32 8-24-8-32-8-16 8-32 8-24-8-32-8-16 8-32 8-24-8-32-8-16 8-32 8-24-8-32-8-16 8-32 8V88z"
        fill="var(--primary)"
      />
      <rect x="48" y="88" width="384" height="6" fill="var(--primary)" />
      {/* shelf lines */}
      <rect x="72" y="176" width="336" height="4" rx="2" fill="var(--border)" />
      <rect x="72" y="256" width="336" height="4" rx="2" fill="var(--border)" />
      {/* product cards row 1 */}
      <g>
        <rect x="88" y="128" width="64" height="44" rx="6" fill="var(--accent)" />
        <rect x="96" y="136" width="48" height="20" rx="3" fill="var(--accent-foreground)" opacity="0.25" />
        <rect x="168" y="128" width="64" height="44" rx="6" fill="var(--accent)" />
        <rect x="176" y="136" width="48" height="20" rx="3" fill="var(--accent-foreground)" opacity="0.25" />
        <rect x="248" y="128" width="64" height="44" rx="6" fill="var(--accent)" />
        <rect x="256" y="136" width="48" height="20" rx="3" fill="var(--accent-foreground)" opacity="0.25" />
        <rect x="328" y="128" width="64" height="44" rx="6" fill="var(--accent)" />
        <rect x="336" y="136" width="48" height="20" rx="3" fill="var(--accent-foreground)" opacity="0.25" />
      </g>
      {/* product cards row 2 */}
      <g>
        <rect x="88" y="208" width="64" height="44" rx="6" fill="var(--secondary)" />
        <rect x="96" y="216" width="48" height="20" rx="3" fill="currentColor" opacity="0.15" />
        <rect x="168" y="208" width="64" height="44" rx="6" fill="var(--secondary)" />
        <rect x="176" y="216" width="48" height="20" rx="3" fill="currentColor" opacity="0.15" />
        <rect x="248" y="208" width="64" height="44" rx="6" fill="var(--secondary)" />
        <rect x="256" y="216" width="48" height="20" rx="3" fill="currentColor" opacity="0.15" />
      </g>
      {/* cart */}
      <g transform="translate(332 200)">
        <rect x="0" y="8" width="56" height="34" rx="6" fill="var(--primary)" />
        <circle cx="12" cy="50" r="5" fill="var(--muted-foreground)" />
        <circle cx="44" cy="50" r="5" fill="var(--muted-foreground)" />
        <path d="M6 18h12M6 26h8" stroke="var(--primary-foreground)" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </g>
      {/* price tag accents */}
      <circle cx="120" cy="300" r="14" fill="var(--accent)" />
      <path d="M114 300h12M120 294v12" stroke="var(--accent-foreground)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="152" y="292" width="72" height="16" rx="8" fill="var(--muted)" />
    </svg>
  )
}
