"use client"

import { useEffect } from "react"
import Lenis from "lenis"

/**
 * Initializes Lenis smooth scrolling once for the whole app.
 * Mounted inside the root layout's ThemeProvider.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const lenis = new Lenis({
      // gentle, non-jarring scroll for a storefront
      lerp: 0.1,
      smoothWheel: true,
      // autoToggle: when any overlay (e.g. the Radix Select filter in the
      // catalog) scroll-locks <html> (overflow:hidden), Lenis adds
      // `lenis-autoToggle` and transitions the overflow property — removing
      // the lock smoothly after the overlay closes instead of snapping the
      // scrollbar back (which caused the visible layout shift).
      autoToggle: true,
    })
    let rafId = 0
    function raf(time: number) {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(rafId)
      lenis.destroy()
    }
  }, [])

  return children
}
