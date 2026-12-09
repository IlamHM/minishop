"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AdminGuard } from "@/components/AdminGuard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useAuth } from "@/context/AuthContext"
import { ApiError, getOrder, getOrders } from "@/lib/api"
import { formatDateTime, formatIDR } from "@/lib/format"
import type { Order, OrderSummary, Pagination as PaginationInfo } from "@/lib/types"
import { ShoppingBag } from "lucide-react"

const PAGE_SIZE = 20

function OrdersAdmin() {
  const { token, logout } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = React.useState<OrderSummary[]>([])
  const [pagination, setPagination] = React.useState<PaginationInfo | null>(null)
  const [page, setPage] = React.useState(1)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [detailOpen, setDetailOpen] = React.useState(false)
  const [detail, setDetail] = React.useState<Order | null>(null)
  const [detailLoading, setDetailLoading] = React.useState(false)

  const load = React.useCallback(
    async (p: number) => {
      setLoading(true)
      setError(null)
      try {
        const res = await getOrders(p, PAGE_SIZE, token)
        setOrders(res.data)
        setPagination(res.pagination)
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) {
          toast.error("Sesi berakhir — silakan login ulang")
          logout()
          router.push("/admin/login")
          return
        }
        if (e instanceof ApiError && e.status === 403) {
          toast.error("Akses hanya untuk admin")
          return
        }
        setError(e instanceof Error ? e.message : "Gagal memuat order")
      } finally {
        setLoading(false)
      }
    },
    [token, logout, router],
  )

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount / page change
    void load(page)
  }, [load, page])

  async function openDetail(id: number) {
    setDetailOpen(true)
    setDetailLoading(true)
    setDetail(null)
    try {
      const order = await getOrder(id, token)
      setDetail(order)
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        toast.error("Order tidak ditemukan")
      } else if (e instanceof ApiError) {
        toast.error(e.message)
      }
      setDetailOpen(false)
    } finally {
      setDetailLoading(false)
    }
  }

  const pages = pagination?.totalPages ?? 1

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Order</h1>
        <p className="text-sm text-muted-foreground">Semua order, urut terbaru dulu.</p>
      </div>

      {error && (
        <Empty className="border">
          <EmptyTitle>Gagal memuat order</EmptyTitle>
          <EmptyDescription>{error}</EmptyDescription>
          <EmptyContent>
            <Button onClick={() => load(page)}>Coba lagi</Button>
          </EmptyContent>
        </Empty>
      )}

      {loading && !error && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <Empty className="border">
          <EmptyContent>
            <ShoppingBag className="size-12 text-muted-foreground" aria-hidden />
          </EmptyContent>
          <EmptyTitle>Belum ada order</EmptyTitle>
          <EmptyDescription>Order akan muncul di sini setelah ada checkout.</EmptyDescription>
        </Empty>
      )}

      {!loading && !error && orders.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Item</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o) => (
                  <TableRow
                    key={o.id}
                    className="cursor-pointer"
                    onClick={() => openDetail(o.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") openDetail(o.id)
                    }}
                    tabIndex={0}
                  >
                    <TableCell className="font-medium">#{o.id}</TableCell>
                    <TableCell className="text-right tabular-nums">{formatIDR(o.totalAmount)}</TableCell>
                    <TableCell className="text-right tabular-nums">{o.itemCount}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{o.status}</Badge>
                    </TableCell>
                    <TableCell>{formatDateTime(o.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {pages > 1 && (
            <Pagination className="mt-8">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      if (page > 1) setPage(page - 1)
                    }}
                    aria-disabled={page <= 1}
                    className={page <= 1 ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
                {Array.from({ length: pages }).map((_, i) => (
                  <PaginationItem key={i}>
                    <PaginationLink
                      href="#"
                      isActive={page === i + 1}
                      onClick={(e) => {
                        e.preventDefault()
                        setPage(i + 1)
                      }}
                    >
                      {i + 1}
                    </PaginationLink>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault()
                      if (page < pages) setPage(page + 1)
                    }}
                    aria-disabled={page >= pages}
                    className={page >= pages ? "pointer-events-none opacity-50" : ""}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}

      {/* Order detail dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Order #{detail?.id ?? "…"}</DialogTitle>
            <DialogDescription>
              {detail ? `${formatDateTime(detail.createdAt)} · Status: ${detail.status}` : "Memuat…"}
            </DialogDescription>
          </DialogHeader>
          {detailLoading && (
            <div className="flex flex-col gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          )}
          {detail && (
            <div className="flex flex-col gap-2">
              {detail.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate">
                    {item.qty} × {item.productName} @ {formatIDR(item.unitPrice)}
                  </span>
                  <span className="tabular-nums">{formatIDR(item.subtotal)}</span>
                </div>
              ))}
              <Separator className="my-2" />
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatIDR(detail.totalAmount)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function AdminOrdersPage() {
  return (
    <AdminGuard>
      <OrdersAdmin />
    </AdminGuard>
  )
}
