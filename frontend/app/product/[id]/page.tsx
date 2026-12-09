"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { toast } from "sonner"
import { Navbar } from "@/components/Navbar"
import { SiteFooter } from "@/components/SiteFooter"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { useCart } from "@/context/CartContext"
import { getProduct } from "@/lib/api"
import { formatIDR } from "@/lib/format"
import type { Product } from "@/lib/types"
import { ArrowLeft, Image as ImageIcon, Minus, Plus, ShoppingCart } from "lucide-react"

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>()
  const id = Number(params.id)
  const { addItem, getQty, hydrated } = useCart()

  const [product, setProduct] = React.useState<Product | null>(null)
  const [qty, setQty] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [notFound, setNotFound] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    setLoading(true)
    getProduct(id)
      .then((p) => {
        if (!cancelled) setProduct(p)
      })
      .catch((e) => {
        if (cancelled) return
        const err = e as { code?: string; message?: string }
        if (err.code === "NOT_FOUND") setNotFound(true)
        else setError(err.message ?? "Gagal memuat produk")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  const inCart = hydrated && product ? getQty(product.id) : 0
  const remaining = product ? product.stock - inCart : 0
  const canAdd = product != null && remaining > 0 && qty <= remaining

  function handleAdd() {
    if (!product) return
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      qty,
    )
    toast.success(`${qty} × ${product.name} ditambahkan ke keranjang`)
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Button variant="ghost" size="sm" asChild className="mb-6 -ml-2">
          <Link href="/catalog">
            <ArrowLeft /> Kembali ke katalog
          </Link>
        </Button>

        {loading && (
          <div className="grid gap-8 md:grid-cols-2">
            <Skeleton className="aspect-[3/2] w-full rounded-lg" />
            <div className="flex flex-col gap-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-8 w-2/3" />
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-10 w-40" />
            </div>
          </div>
        )}

        {(notFound || error) && !loading && (
          <Empty className="border">
            <EmptyTitle>{notFound ? "Produk tidak ditemukan" : "Terjadi kesalahan"}</EmptyTitle>
            <EmptyDescription>
              {notFound
                ? "Produk yang kamu cari tidak ada atau sudah dihapus."
                : error}
            </EmptyDescription>
            <EmptyContent>
              <Button asChild>
                <Link href="/catalog">Kembali ke katalog</Link>
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {!loading && product && (
          <div className="grid gap-8 md:grid-cols-2">
            <AspectRatio ratio={3 / 2} className="bg-muted overflow-hidden rounded-lg">
              {product.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="size-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = "https://picsum.photos/seed/placeholder/600/400"
                  }}
                />
              ) : (
                // Never render <img src=""> — empty src triggers a browser
                // warning and may refetch the current page.
                <span
                  className="flex size-full items-center justify-center text-muted-foreground"
                  aria-hidden
                >
                  <ImageIcon className="size-12" />
                </span>
              )}
            </AspectRatio>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{product.category}</Badge>
                {product.stock === 0 ? (
                  <Badge variant="destructive">Habis</Badge>
                ) : (
                  <Badge variant="outline">Stok {product.stock}</Badge>
                )}
              </div>
              <h1 className="text-3xl font-bold tracking-tight">{product.name}</h1>
              <p className="text-2xl font-semibold">{formatIDR(product.price)}</p>
              <p className="text-muted-foreground">{product.description}</p>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 rounded-md border">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Kurangi jumlah"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    disabled={qty <= 1}
                  >
                    <Minus />
                  </Button>
                  <span className="w-10 text-center font-medium tabular-nums" aria-live="polite">
                    {qty}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Tambah jumlah"
                    onClick={() => setQty((q) => Math.min(remaining, q + 1))}
                    disabled={qty >= remaining || remaining === 0}
                  >
                    <Plus />
                  </Button>
                </div>
                <Button
                  onClick={handleAdd}
                  disabled={!canAdd}
                  className="transition-transform active:scale-95"
                >
                  <ShoppingCart />
                  {product.stock === 0
                    ? "Stok habis"
                    : remaining === 0
                      ? "Maks. stok tercapai"
                      : "Tambah ke keranjang"}
                </Button>
              </div>
              {hydrated && inCart > 0 && (
                <p className="text-sm text-muted-foreground">
                  {inCart} item produk ini sudah ada di keranjang.
                </p>
              )}
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
