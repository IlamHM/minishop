"use client" // Error boundaries must be Client Components

import { ErrorFallback } from "@/components/error-fallback"

export default function Error({
  error,
  retry,
  reset,
}: {
  error: Error & { digest?: string }
  retry: () => void
  reset: () => void
}) {
  return <ErrorFallback error={error} retry={retry} reset={reset} />
}
