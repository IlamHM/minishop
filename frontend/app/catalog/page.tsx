"use client"

import * as React from "react"
import { Navbar } from "@/components/Navbar"
import { SiteFooter } from "@/components/SiteFooter"
import { ProductCard } from "@/components/ProductCard"
import { Reveal } from "@/components/Reveal"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { getCategories, getProducts } from "@/lib/api"
import type { Product, Pagination as PaginationInfo } from "@/lib/types"
import { Check, ChevronDown, CircleCheck, PackageSearch, Search } from "lucide-react"

const PAGE_SIZE = 12
const ALL_CATEGORIES = "__all__"

function ProductSkeletonGrid({ count }: { count: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-2">
          <Skeleton className="aspect-[3/2] w-full rounded-lg" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-6 w-1/2" />
        </div>
      ))}
    </div>
  )
}

export default function CatalogPage() {
  const [search, setSearch] = React.useState("")
  const [category, setCategory] = React.useState(ALL_CATEGORIES)
  const [page, setPage] = React.useState(1)
  const [categories, setCategories] = React.useState<string[]>([])
  const [products, setProducts] = React.useState<Product[]>([])
  const [pagination, setPagination] = React.useState<PaginationInfo | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    getCategories()
      .then((res) => {
        if (!cancelled) setCategories(res.data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  // Reset accumulation when filter changes — during render, not in an effect
  // (avoids cascading renders; see react.dev "adjusting state when props change")
  const [prevFilter, setPrevFilter] = React.useState(`${search}|${category}`)
  const filterKey = `${search}|${category}`
  if (prevFilter !== filterKey) {
    setPrevFilter(filterKey)
    setPage(1)
    setProducts([])
  }

  React.useEffect(() => {
    let cancelled = false
    const t = setTimeout(
      () => {
        if (cancelled) return
        setLoading(true)
        setError(null)
        getProducts({
          search: search || undefined,
          category: category === ALL_CATEGORIES ? undefined : category,
          page,
          limit: PAGE_SIZE,
        })
          .then((res) => {
            if (cancelled) return
            // Page 1 replaces; subsequent pages accumulate (infinite scroll)
            setProducts((prev) => (page === 1 ? res.data : [...prev, ...res.data]))
            setPagination(res.pagination)
          })
          .catch((e) => {
            if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat produk")
          })
          .finally(() => {
            if (!cancelled) setLoading(false)
          })
      },
      // debounce only when typing search; page advances fetch immediately
      search ? 250 : 0,
    )
    return () => {
      cancelled = true
      clearTimeout(t)
    }
  }, [search, category, page])

  const totalPages = pagination?.totalPages ?? 1
  const hasMore = page < totalPages

  // Infinite scroll sentinel: loads the next page when it nears the viewport.
  // Guards: skip while a fetch is in flight, on error, or when no more pages —
  // prevents double-fire and repeated fetches for small result sets.
  const sentinelRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const el = sentinelRef.current
    if (!el || loading || error || !hasMore) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setPage((p) => (p < totalPages ? p + 1 : p))
        }
      },
      { rootMargin: "200px 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loading, error, hasMore, totalPages])

  const isInitialLoading = loading && products.length === 0 && !error
  const isLoadingMore = loading && products.length > 0

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Reveal className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Katalog produk</h1>
          <p className="mt-1 text-muted-foreground">
            Jelajahi semua produk MiniShop — scroll untuk memuat lebih banyak.
          </p>
        </Reveal>

        {/* Controls */}
        <Reveal className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              placeholder="Cari produk…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
              aria-label="Cari produk"
            />
          </div>
          {/* Category filter — Popover (non-modal) instead of Radix Select:
              Select hardcodes a react-remove-scroll lock while open, which
              hid the page scrollbar for no reason. A small dropdown like
              this does not justify a scroll lock. Popover's default
              (modal=false) locks nothing. */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className="w-full justify-between sm:w-48"
                aria-label="Filter kategori"
              >
                {category === ALL_CATEGORIES ? "Semua kategori" : category}
                <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-48 p-0" align="start">
              <Command>
                <CommandInput placeholder="Cari kategori…" aria-label="Cari kategori" />
                <CommandList>
                  <CommandEmpty>Kategori tidak ditemukan</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value={ALL_CATEGORIES}
                      onSelect={() => setCategory(ALL_CATEGORIES)}
                    >
                      <Check
                        className={`size-4 ${category === ALL_CATEGORIES ? "opacity-100" : "opacity-0"}`}
                        aria-hidden
                      />
                      Semua kategori
                    </CommandItem>
                    {categories.map((c) => (
                      <CommandItem key={c} value={c} onSelect={() => setCategory(c)}>
                        <Check
                          className={`size-4 ${category === c ? "opacity-100" : "opacity-0"}`}
                          aria-hidden
                        />
                        {c}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </Reveal>

        {/* Error state */}
        {error && (
          <Empty className="border">
            <EmptyTitle>Gagal memuat produk</EmptyTitle>
            <EmptyDescription>{error}</EmptyDescription>
            <EmptyContent>
              <Button onClick={() => setPage((p) => p)}>Coba lagi</Button>
            </EmptyContent>
          </Empty>
        )}

        {/* Initial loading state */}
        {isInitialLoading && <ProductSkeletonGrid count={8} />}

        {/* Empty state */}
        {!loading && !error && products.length === 0 && (
          <Empty className="border">
            <EmptyContent>
              <PackageSearch className="size-12 text-muted-foreground" aria-hidden />
            </EmptyContent>
            <EmptyTitle>Tidak ada produk</EmptyTitle>
            <EmptyDescription>
              Coba ubah kata kunci pencarian atau filter kategori.
            </EmptyDescription>
            <EmptyContent>
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("")
                  setCategory(ALL_CATEGORIES)
                }}
              >
                Reset filter
              </Button>
            </EmptyContent>
          </Empty>
        )}

        {/* Success state — accumulated grid with subtle stagger reveal */}
        {products.length > 0 && !error && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p, i) => (
                <Reveal key={p.id} delay={(i % PAGE_SIZE) % 4 * 60}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>

            {/* Sentinel + progressive states */}
            <div ref={sentinelRef} aria-hidden className="h-px" />
            {isLoadingMore && (
              <div
                className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground"
                role="status"
                aria-live="polite"
              >
                <Spinner /> Memuat produk berikutnya…
              </div>
            )}
            {!loading && !hasMore && (
              <Reveal className="mt-8 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <CircleCheck className="size-4 text-primary" aria-hidden />
                Semua {pagination?.total ?? products.length} produk ditampilkan
              </Reveal>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
