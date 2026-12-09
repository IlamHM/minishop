"use client"

import Link from "next/link"
import { toast } from "sonner"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useCart } from "@/context/CartContext"
import { formatIDR } from "@/lib/format"
import type { Product } from "@/lib/types"
import { Image as ImageIcon, ShoppingCart } from "lucide-react"

export function ProductCard({ product }: { product: Product }) {
  const { addItem, getQty, hydrated } = useCart()
  const inCart = hydrated ? getQty(product.id) : 0
  const outOfStock = product.stock === 0
  const maxedOut = inCart >= product.stock
  const disabled = outOfStock || maxedOut

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      1,
    )
    toast.success(`${product.name} ditambahkan ke keranjang`)
  }

  return (
    <Card className="group overflow-hidden transition-shadow hover:shadow-md">
      <Link href={`/product/${product.id}`} className="block focus-visible:outline-none" tabIndex={-1}>
        <AspectRatio ratio={3 / 2} className="bg-muted overflow-hidden">
          {product.imageUrl ? (
            /* plain <img>: imageUrl is an arbitrary external URL from the contract */
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
              onError={(e) => {
                // fallback placeholder when URL fails (contract: imageUrl optional)
                e.currentTarget.src = "https://picsum.photos/seed/placeholder/600/400"
              }}
            />
          ) : (
            // Never render <img src=""> — empty src triggers a browser warning
            // and may refetch the current page. Neutral placeholder instead.
            <span
              className="flex size-full items-center justify-center text-muted-foreground"
              aria-hidden
            >
              <ImageIcon className="size-8" />
            </span>
          )}
        </AspectRatio>
      </Link>
      <CardHeader className="gap-1">
        <div className="flex items-center justify-between gap-2">
          <Badge variant="secondary">{product.category}</Badge>
          {outOfStock ? (
            <Badge variant="destructive">Habis</Badge>
          ) : product.stock <= 8 ? (
            <Badge variant="outline">Sisa {product.stock}</Badge>
          ) : null}
        </div>
        <CardTitle className="line-clamp-1 text-base">
          <Link
            href={`/product/${product.id}`}
            className="transition-colors hover:text-primary hover:underline underline-offset-4"
          >
            {product.name}
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold">{formatIDR(product.price)}</p>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full transition-transform active:scale-95"
          onClick={handleAdd}
          disabled={disabled}
          aria-disabled={disabled}
        >
          <ShoppingCart />
          {outOfStock ? "Stok habis" : maxedOut ? "Maks. stok tercapai" : "Tambah ke keranjang"}
        </Button>
      </CardFooter>
    </Card>
  )
}
