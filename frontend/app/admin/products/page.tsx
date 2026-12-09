"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AdminGuard } from "@/components/AdminGuard"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/context/AuthContext"
import {
  ApiError,
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from "@/lib/api"
import { formatIDR } from "@/lib/format"
import type { Product, ProductPayload } from "@/lib/types"
import { Image as ImageIcon, Package, Pencil, Plus, Trash2 } from "lucide-react"

const EMPTY_FORM: ProductPayload = {
  name: "",
  description: "",
  price: 0,
  category: "",
  imageUrl: "",
  stock: 0,
}

function ProductsAdmin() {
  const { token, logout } = useAuth()
  const router = useRouter()
  const [products, setProducts] = React.useState<Product[]>([])
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const [dialogOpen, setDialogOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Product | null>(null)
  const [form, setForm] = React.useState<ProductPayload>(EMPTY_FORM)
  const [formErrors, setFormErrors] = React.useState<Record<string, string[]>>({})
  const [saving, setSaving] = React.useState(false)

  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null)
  const [deleting, setDeleting] = React.useState(false)

  // setState only in async callbacks (after await), never synchronously —
  // this is a data-fetch effect, not a state adjustment during render.
  const load = React.useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getProducts({ limit: 50 })
      setProducts(res.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat produk")
    } finally {
      setLoading(false)
    }
  }, [])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- data fetch on mount
    void load()
  }, [load])

  /** 401 → session invalid, back to login; 403 → non-admin token */
  function handleAuthError(e: ApiError): boolean {
    if (e.status === 401) {
      toast.error("Sesi berakhir — silakan login ulang")
      logout()
      router.push("/admin/login")
      return true
    }
    if (e.status === 403) {
      toast.error("Akses hanya untuk admin")
      return true
    }
    return false
  }

  function openCreate() {
    setEditing(null)
    setForm(EMPTY_FORM)
    setFormErrors({})
    setDialogOpen(true)
  }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      category: p.category,
      imageUrl: p.imageUrl,
      stock: p.stock,
    })
    setFormErrors({})
    setDialogOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setFormErrors({})
    try {
      const payload: ProductPayload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      }
      if (editing) {
        await updateProduct(editing.id, payload, token)
        toast.success("Produk diperbarui")
      } else {
        await createProduct(payload, token)
        toast.success("Produk ditambahkan")
      }
      setDialogOpen(false)
      await load()
    } catch (err) {
      if (err instanceof ApiError) {
        if (handleAuthError(err)) return
        if (err.status === 422) {
          setFormErrors((err.details ?? {}) as Record<string, string[]>)
        } else if (err.status === 404) {
          toast.error("Produk tidak ditemukan")
          setDialogOpen(false)
          await load()
        } else {
          toast.error(err.message)
        }
      } else {
        toast.error("Terjadi kesalahan tak terduga")
      }
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteProduct(deleteTarget.id, token)
      toast.success(`"${deleteTarget.name}" dihapus`)
      setDeleteTarget(null)
      await load()
    } catch (err) {
      if (err instanceof ApiError) {
        if (handleAuthError(err)) return
        if (err.status === 404) {
          toast.error("Produk sudah tidak ada")
          setDeleteTarget(null)
          await load()
        } else {
          toast.error(err.message)
        }
      } else {
        toast.error("Terjadi kesalahan tak terduga")
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Produk</h1>
          <p className="text-sm text-muted-foreground">Kelola katalog produk.</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" /> Tambah produk
        </Button>
      </div>

      {error && (
        <Empty className="border">
          <EmptyTitle>Gagal memuat produk</EmptyTitle>
          <EmptyDescription>{error}</EmptyDescription>
          <EmptyContent>
            <Button onClick={load}>Coba lagi</Button>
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

      {!loading && !error && products.length === 0 && (
        <Empty className="border">
          <EmptyContent>
            <Package className="size-12 text-muted-foreground" aria-hidden />
          </EmptyContent>
          <EmptyTitle>Belum ada produk</EmptyTitle>
          <EmptyDescription>Tambahkan produk pertama untuk mulai.</EmptyDescription>
          <EmptyContent>
            <Button onClick={openCreate}>
              <Plus className="size-4" /> Tambah produk
            </Button>
          </EmptyContent>
        </Empty>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Produk</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead className="text-right">Harga</TableHead>
                <TableHead className="text-right">Stok</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {p.imageUrl ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={p.imageUrl}
                          alt=""
                          className="size-10 rounded-md object-cover"
                          onError={(e) => {
                            e.currentTarget.src = "https://picsum.photos/seed/placeholder/600/400"
                          }}
                        />
                      ) : (
                        // Never render <img src=""> — empty src triggers a
                        // browser warning and may refetch the current page.
                        // F-03: render a neutral placeholder instead.
                        <span
                          className="flex size-10 items-center justify-center rounded-md bg-muted text-muted-foreground"
                          aria-hidden
                        >
                          <ImageIcon className="size-4" />
                        </span>
                      )}
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{p.category}</Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{formatIDR(p.price)}</TableCell>
                  <TableCell className="text-right tabular-nums">{p.stock}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" aria-label={`Edit ${p.name}`} onClick={() => openEdit(p)}>
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus ${p.name}`}
                        onClick={() => setDeleteTarget(p)}
                      >
                        <Trash2 className="text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Create / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit produk" : "Tambah produk"}</DialogTitle>
            <DialogDescription>
              {editing ? `Memperbarui "${editing.name}".` : "Isi detail produk baru."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nama</Label>
              <Input
                id="name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                aria-invalid={!!formErrors.name}
                required
                maxLength={200}
              />
              {formErrors.name && <p className="text-sm text-destructive">{formErrors.name.join(", ")}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Deskripsi</Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                maxLength={2000}
                rows={3}
              />
              {formErrors.description && (
                <p className="text-sm text-destructive">{formErrors.description.join(", ")}</p>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="price">Harga (Rp)</Label>
                <Input
                  id="price"
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: Number(e.target.value) }))}
                  aria-invalid={!!formErrors.price}
                  required
                />
                {formErrors.price && <p className="text-sm text-destructive">{formErrors.price.join(", ")}</p>}
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="stock">Stok</Label>
                <Input
                  id="stock"
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
                  aria-invalid={!!formErrors.stock}
                  required
                />
                {formErrors.stock && <p className="text-sm text-destructive">{formErrors.stock.join(", ")}</p>}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="category">Kategori</Label>
              <Input
                id="category"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                aria-invalid={!!formErrors.category}
                required
                maxLength={100}
              />
              {formErrors.category && (
                <p className="text-sm text-destructive">{formErrors.category.join(", ")}</p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="imageUrl">URL gambar (opsional)</Label>
              <Input
                id="imageUrl"
                type="url"
                placeholder="https://…"
                value={form.imageUrl}
                onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                aria-invalid={!!formErrors.imageUrl}
              />
              {formErrors.imageUrl && (
                <p className="text-sm text-destructive">{formErrors.imageUrl.join(", ")}</p>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Batal
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? <Spinner className="size-4" /> : null}
                {saving ? "Menyimpan…" : editing ? "Simpan perubahan" : "Tambah"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus produk?</AlertDialogTitle>
            <AlertDialogDescription>
              {`"${deleteTarget?.name}" akan dihapus permanen. Order yang sudah tercatat tidak terpengaruh.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleting}>
              {deleting ? "Menghapus…" : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export default function AdminProductsPage() {
  return (
    <AdminGuard>
      <ProductsAdmin />
    </AdminGuard>
  )
}
