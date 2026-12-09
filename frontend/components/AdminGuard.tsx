"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/context/AuthContext"
import { LayoutDashboard, LogOut, Package, ShoppingBag } from "lucide-react"

/**
 * Wraps /admin/* pages (except login). Redirects to /admin/login when no token.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { token, user, hydrated, logout } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  React.useEffect(() => {
    if (hydrated && !token) {
      router.replace("/admin/login")
    }
  }, [hydrated, token, router])

  if (!hydrated) {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
    )
  }

  if (!token) return null // redirect in flight

  const nav = [
    { href: "/admin/products", label: "Produk", icon: Package },
    { href: "/admin/orders", label: "Order", icon: ShoppingBag },
  ] as const

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <LayoutDashboard className="size-4" />
            </span>
            <span>MiniShop Admin</span>
          </Link>
          <nav className="flex items-center gap-2" aria-label="Navigasi admin">
            {nav.map((item) => (
              <Button key={item.href} variant={pathname?.startsWith(item.href) ? "secondary" : "ghost"} asChild>
                <Link href={item.href}>
                  <item.icon className="size-4" /> {item.label}
                </Link>
              </Button>
            ))}
            <span className="hidden text-sm text-muted-foreground sm:block">{user?.email}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                logout()
                router.push("/admin/login")
              }}
            >
              <LogOut className="size-4" /> Keluar
            </Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  )
}
