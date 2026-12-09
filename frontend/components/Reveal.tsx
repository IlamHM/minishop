"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Reveal on scroll — fade+slide subtle via IntersectionObserver + CSS transition.
 *
 * Hydration-safe by design: NO React state. The rendered markup is identical
 * on server and first client render ("reveal-base" only). The Intersection-
 * Observer runs post-mount (useEffect) and toggles the "reveal-visible" class
 * imperatively via classList — never causing a React re-render, so SSR HTML
 * and hydrated output always match.
 *
 * - transform/opacity only (no layout thrash)
 * - disabled automatically under prefers-reduced-motion (CSS media query)
 * - observer disconnected after reveal (fires once, no leak)
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  /** stagger offset in ms, keep ≤ 300 total across a group */
  delay?: number
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const el = ref.current
    if (!el) return

    // No IntersectionObserver support → show content immediately, no animation.
    if (typeof IntersectionObserver === "undefined") {
      el.classList.add("reveal-visible")
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible")
          observer.disconnect()
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn("reveal-base", className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
