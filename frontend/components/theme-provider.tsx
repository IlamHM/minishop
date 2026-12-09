"use client"

import * as React from "react"

type Theme = "light" | "dark"

const STORAGE_KEY = "minishop_theme"

function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

function applyTheme(theme: Theme) {
  const root = document.documentElement
  root.classList.toggle("dark", theme === "dark")
  root.style.colorScheme = theme
}

// Mirrors what the inline anti-FOUC script in the root layout computed.
function readInitialTheme(): Theme {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === "light" || stored === "dark") return stored
  return getSystemTheme()
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)")
  const onSystemChange = () => {
    // System changes only apply when the user has NOT manually overridden.
    if (localStorage.getItem(STORAGE_KEY) === null) callback()
  }
  media.addEventListener("change", onSystemChange)
  window.addEventListener("minishop-theme-change", callback)
  return () => {
    media.removeEventListener("change", onSystemChange)
    window.removeEventListener("minishop-theme-change", callback)
  }
}

// IMPORTANT: must stay "light" on the FIRST client render — it has to match
// the server snapshot, otherwise useSyncExternalStore reports a different
// value during hydration (hydration mismatch in ThemeToggle/sonner). The
// inline script in the layout already applied the real theme class to <html>
// pre-paint; ThemeProvider syncs this snapshot to the real value on mount.
let snapshot: Theme = "light"

export function useTheme() {
  const theme = React.useSyncExternalStore(
    subscribe,
    () => snapshot,
    // Server snapshot: "light" — <html> carries suppressHydrationWarning and
    // the inline script fixes the class before paint.
    () => "light" as Theme,
  )

  const setTheme = React.useCallback((next: Theme) => {
    snapshot = next
    localStorage.setItem(STORAGE_KEY, next)
    applyTheme(next)
    window.dispatchEvent(new Event("minishop-theme-change"))
  }, [])

  const toggleTheme = React.useCallback(() => {
    setTheme(snapshot === "dark" ? "light" : "dark")
  }, [setTheme])

  return { theme, setTheme, toggleTheme }
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { toggleTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key.toLowerCase() !== "d") return
      if (isTypingTarget(event.target)) return
      toggleTheme()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [toggleTheme])

  return null
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    const real = readInitialTheme()
    if (real !== snapshot) {
      snapshot = real
      applyTheme(real)
      // Notify all useSyncExternalStore subscribers so they re-read the
      // corrected snapshot after mount.
      window.dispatchEvent(new Event("minishop-theme-change"))
    } else {
      applyTheme(real)
    }
  }, [])

  return (
    <>
      <ThemeHotkey />
      {children}
    </>
  )
}
