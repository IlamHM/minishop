"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Navbar } from "@/components/Navbar"
import { SiteFooter } from "@/components/SiteFooter"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { useCart } from "@/context/CartContext"
import { ApiError, checkout, getProduct } from "@/lib/api"
import { formatIDR } from "@/lib/format"
import type { InsufficientStockItem } from "@/lib/types"
import { Minus, Plus, ShoppingCart, Trash2, TriangleAlert } from "lucide-react"

export default function CartPage() {
  const router = useRouter()
  const { items, hydrated, subtotal, setQty, removeItem, clearCart } = useCart()
  const [checkingOut, setCheckingOut] = React.useState(false)
  const [stockIssues, setStockIssues] = React.useState<InsufficientStockItem[]>([])

  async function refreshStock(productIds: number[]) {
    // Pull fresh stock from API and re-cap cart items (contract §6 note for 409)
    for (const pid of productIds) {
      try {
        const p = await getProduct(pid)
        const cartItem = items.find((i) => i.productId === pid)
        if (cartItem && cartItem.qty > p.stock) {
          setQty(pid, p.stock, p.stock)
        }
      } catch {
        // product may have been deleted — leave as-is; server will 404 on retry
      }
    }
  }

  async function handleCheckout() {
    setCheckingOut(true)
    setStockIssues([])
    try {
      const order = await checkout({
        items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
      })
      clearCart()
      toast.success("Checkout berhasil!")
      // carry the order to the success page via sessionStorage (mock mode keeps
      // order in memory; real backend reads it via orderId — admin side only)
      sessionStorage.setItem(`minishop_order_${order.id}`, JSON.stringify(order))
      router.push(`/checkout/success?orderId=${order.id}`)
    } catch (e) {
      if (e instanceof ApiError && e.code === "INSUFFICIENT_STOCK") {
        const issueItems = e.insufficientItems
        setStockIssues(issueItems)
        await refreshStock(issueItems.map((i) => i.productId))
        toast.error("Stok tidak mencukupi untuk beberapa produk")
      } else if (e instanceof ApiError && e.code === "NOT_FOUND") {
        toast.error("Salah satu produk tidak ditemukan — keranjang mungkin berisi produk yang dihapus")
      } else if (e instanceof ApiError) {
        toast.error(e.message)
      } else {
        toast.error("Terjadi kesalahan tak terduga")
      }
    } finally {
      setCheckingOut(false)
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">Keranjang</h1>

        {!hydrated && (
          <div className="flex flex-col gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        )}

        {hydrated && items.length === 0 && (
          <Empty className="border">
            <EmptyContent>
              <ShoppingCart className="size-12 text-muted-foreground" aria-hidden />
            </EmptyContent>
            <EmptyTitle>Keranjang kosong</EmptyTitle>
            <EmptyDescription>Belum ada produk yang ditambahkan.</EmptyDescription>
            <EmptyContent>
              <Button asChild>
                <Link href="/catalog">Mulai belanja</Link>
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {hydrated && items.length > 0 && (
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <div className="flex flex-col gap-4">
              {stockIssues.length > 0 && (
                <Alert variant="destructive" role="alert">
                  <TriangleAlert />
                  <AlertTitle>Stok tidak mencukupi</AlertTitle>
                  <AlertDescription>
                    <ul className="mt-1 list-disc pl-4">
                      {stockIssues.map((i) => (
                        <li key={i.productId}>
                          {i.productName}: diminta {i.requestedQty}, tersedia {i.availableStock}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-1 block">Jumlah di keranjang sudah disesuaikan dengan stok terbaru.</span>
                  </AlertDescription>
                </Alert>
              )}

              {items.map((item) => (
                <Card key={item.productId}>
                  <CardContent className="flex items-center gap-4 pt-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="size-20 shrink-0 rounded-md object-cover"
                      onError={(e) => {
                        e.currentTarget.src = "https://picsum.photos/seed/placeholder/600/400"
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/product/${item.productId}`}
                        className="font-medium hover:underline underline-offset-4"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-muted-foreground">{formatIDR(item.price)}</p>
                      {item.qty >= item.stock && (
                        <p className="text-xs text-muted-foreground">Maks. stok: {item.stock}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 rounded-md border">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Kurangi jumlah ${item.name}`}
                        onClick={() => setQty(item.productId, item.qty - 1, item.stock)}
                      >
                        <Minus />
                      </Button>
                      <span className="w-10 text-center font-medium tabular-nums" aria-live="polite">
                        {item.qty}
                      </span>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Tambah jumlah ${item.name}`}
                        onClick={() => setQty(item.productId, item.qty + 1, item.stock)}
                        disabled={item.qty >= item.stock}
                      >
                        <Plus />
                      </Button>
                    </div>
                    <div className="w-28 text-right font-medium tabular-nums">
                      {formatIDR(item.price * item.qty)}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Hapus ${item.name} dari keranjang`}
                      onClick={() => removeItem(item.productId)}
                    >
                      <Trash2 className="text-destructive" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="h-fit lg:sticky lg:top-24">
              <CardHeader>
                <CardTitle>Ringkasan</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                {items.map((i) => (
                  <div key={i.productId} className="flex justify-between gap-2 text-sm">
                    <span className="min-w-0 truncate text-muted-foreground">
                      {i.qty} × {i.name}
                    </span>
                    <span className="tabular-nums">{formatIDR(i.price * i.qty)}</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatIDR(subtotal)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full transition-transform active:scale-95"
                  size="lg"
                  onClick={handleCheckout}
                  disabled={checkingOut}
                >
                  {checkingOut ? "Memproses…" : "Checkout"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
