"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCart } from "@/context/CartContext"
import { ThemeToggle } from "@/components/ThemeToggle"
import { Store, ShoppingCart } from "lucide-react"

export function Navbar() {
  const pathname = usePathname()
  const { itemCount, hydrated } = useCart()

  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold transition-opacity hover:opacity-80">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Store className="size-4" />
          </span>
          <span>MiniShop</span>
        </Link>
        <nav className="flex items-center gap-2" aria-label="Navigasi utama">
          <Button variant={pathname === "/" ? "secondary" : "ghost"} asChild>
            <Link href="/">Beranda</Link>
          </Button>
          <Button
            variant={pathname === "/catalog" || pathname?.startsWith("/product") ? "secondary" : "ghost"}
            asChild
          >
            <Link href="/catalog">Katalog</Link>
          </Button>
          <Button variant={pathname?.startsWith("/admin") ? "secondary" : "ghost"} asChild>
            <Link href="/admin/products">Admin</Link>
          </Button>
          <Button
            variant="outline"
            size="icon"
            asChild
            className="relative transition-transform hover:scale-105 active:scale-95"
          >
            <Link href="/cart" aria-label={`Keranjang, ${itemCount} item`}>
              <ShoppingCart />
              {hydrated && itemCount > 0 && (
                <Badge
                  className="absolute -top-1.5 -right-1.5 size-5 justify-center rounded-full px-0 text-[10px]"
                  aria-hidden
                >
                  {itemCount > 99 ? "99+" : itemCount}
                </Badge>
              )}
            </Link>
          </Button>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  )
}
