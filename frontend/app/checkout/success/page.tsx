"use client"

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Navbar } from "@/components/Navbar"
import { SiteFooter } from "@/components/SiteFooter"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { formatIDR, formatDateTime } from "@/lib/format"
import type { Order } from "@/lib/types"
import { CircleCheck } from "lucide-react"
import { Suspense } from "react"

function SuccessContent() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get("orderId")
  const [order, setOrder] = React.useState<Order | null>(null)
  const [loaded, setLoaded] = React.useState(false)

  // Read order snapshot from sessionStorage once on mount — syncing with an
  // external store, intentional setState (client-only data unavailable to SSR).
  React.useEffect(() => {
    if (orderId) {
      try {
        const raw = sessionStorage.getItem(`minishop_order_${orderId}`)
        // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with sessionStorage on mount
        if (raw) setOrder(JSON.parse(raw) as Order)
      } catch {
        // ignore
      }
    }
    setLoaded(true)
  }, [orderId])

  if (!loaded) return null

  if (!orderId || !order) {
    return (
      <Empty className="border">
        <EmptyTitle>Order tidak ditemukan</EmptyTitle>
        <EmptyDescription>
          Data order tidak tersedia di sesi ini. Mungkin halaman dibuka langsung tanpa checkout.
        </EmptyDescription>
        <EmptyContent>
          <Button asChild>
            <Link href="/catalog">Kembali ke katalog</Link>
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <Card>
        <CardHeader className="items-center text-center">
          <CircleCheck className="size-12 text-green-600" aria-hidden />
          <CardTitle className="text-2xl">Order berhasil!</CardTitle>
          <p className="text-sm text-muted-foreground">
            Order #{order.id} · {formatDateTime(order.createdAt)} · Status: {order.status}
          </p>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {order.items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-2 text-sm">
              <span className="min-w-0 truncate">
                {item.qty} × {item.productName}
              </span>
              <span className="tabular-nums">{formatIDR(item.subtotal)}</span>
            </div>
          ))}
          <Separator className="my-2" />
          <div className="flex justify-between text-base font-semibold">
            <span>Total</span>
            <span className="tabular-nums">{formatIDR(order.totalAmount)}</span>
          </div>
          <Button asChild className="mt-4">
            <Link href="/catalog">Lanjut belanja</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Suspense fallback={null}>
          <SuccessContent />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
