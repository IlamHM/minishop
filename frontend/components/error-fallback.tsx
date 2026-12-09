"use client"

import * as React from "react"
import Link from "next/link"
import { TriangleAlert, RotateCcw, House } from "lucide-react"
import { Button } from "@/components/ui/button"

type ErrorFallbackProps = {
  error: Error & { digest?: string }
  // Next.js 16 error boundaries pass both callbacks: retry() re-fetches and
  // re-renders the segment; reset() clears the boundary without re-fetching.
  retry: () => void
  reset?: () => void
  title?: string
  description?: string
}

export function ErrorFallback({
  error,
  retry,
  reset,
  title = "Something went wrong",
  description = "An unexpected error occurred while rendering this page. You can try again — if it keeps failing, the error has been logged for review.",
}: ErrorFallbackProps) {
  React.useEffect(() => {
    // TODO(observability): forward to an error reporting service once installed.
    console.error(error)
  }, [error])

  return (
    <div
      role="alert"
      className="flex min-h-[50svh] flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <TriangleAlert className="size-6" />
      </div>
      <div className="flex max-w-md flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-balance text-muted-foreground">
          {description}
        </p>
        {error.digest ? (
          <p className="mt-1 font-mono text-xs text-muted-foreground">
            Error ID: {error.digest}
          </p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <Button onClick={() => retry()}>
          <RotateCcw />
          Try again
        </Button>
        {reset ? (
          <Button variant="outline" onClick={() => reset()}>
            Reset view
          </Button>
        ) : null}
        <Button variant="ghost" asChild>
          <Link href="/">
            <House />
            Home
          </Link>
        </Button>
      </div>
    </div>
  )
}
