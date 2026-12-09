import type {
  CategoriesResponse,
  LoginResponse,
  Order,
  OrderListResponse,
  Product,
  ProductListResponse,
  ProductPayload,
} from "./types"

// 8 products matching the seeded dataset shape (B-02). Product #8 has stock 8
// as the low-stock edge-case fixture. This module is stateful so mock admin
// CRUD and checkout behave like the real backend during a session.
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 1,
    name: "Kopi Arabika Gayo 200g",
    description:
      "Biji kopi arabika premium dari dataran tinggi Gayo, medium roast, notes cokelat dan citrus.",
    price: 95000,
    category: "Minuman",
    imageUrl: "https://picsum.photos/seed/kopi/600/400",
    stock: 20,
    createdAt: "2026-12-09T10:00:00+07:00",
  },
  {
    id: 2,
    name: "Teh Melati Celup",
    description: "Teh melati isi 25 kantong, aroma lembut tanpa pemanis tambahan.",
    price: 25000,
    category: "Minuman",
    imageUrl: "https://picsum.photos/seed/teh/600/400",
    stock: 50,
    createdAt: "2026-12-09T10:05:00+07:00",
  },
  {
    id: 3,
    name: "Keripik Singkong Pedas",
    description: "Keripik singkong renyah dengan bumbu pedas level medium, kemasan 150g.",
    price: 18000,
    category: "Makanan",
    imageUrl: "https://picsum.photos/seed/keripik/600/400",
    stock: 30,
    createdAt: "2026-12-09T10:10:00+07:00",
  },
  {
    id: 4,
    name: "Totebag Kanvas",
    description: "Totebag kanvas 12oz dengan sablon minimalis, ukuran 38x40cm.",
    price: 25000,
    category: "Aksesoris",
    imageUrl: "https://picsum.photos/seed/totebag/600/400",
    stock: 15,
    createdAt: "2026-12-09T10:15:00+07:00",
  },
  {
    id: 5,
    name: "Madu Hutan Sumbawa 250ml",
    description: "Madu hutan murni dari Sumbawa, tanpa campuran gula tambahan.",
    price: 85000,
    category: "Minuman",
    imageUrl: "https://picsum.photos/seed/madu/600/400",
    stock: 12,
    createdAt: "2026-12-09T10:20:00+07:00",
  },
  {
    id: 6,
    name: "Gantungan Kunci Kayu",
    description: "Gantungan kunci ukiran kayu jati, finishing natural.",
    price: 15000,
    category: "Aksesoris",
    imageUrl: "https://picsum.photos/seed/ganci/600/400",
    stock: 40,
    createdAt: "2026-12-09T10:25:00+07:00",
  },
  {
    id: 7,
    name: "Brownies Cokelat Panggang",
    description: "Brownies cokelat panggang lapis keju, kemasan box 250g.",
    price: 65000,
    category: "Makanan",
    imageUrl: "https://picsum.photos/seed/brownies/600/400",
    stock: 10,
    createdAt: "2026-12-09T10:30:00+07:00",
  },
  {
    id: 8,
    name: "Sedotan Stainless Set",
    description: "Set 4 sedotan stainless + sikat pembersih, reusable dan food-grade.",
    price: 35000,
    category: "Aksesoris",
    imageUrl: "https://picsum.photos/seed/sedotan/600/400",
    stock: 8,
    createdAt: "2026-12-09T10:35:00+07:00",
  },
]

const products: Product[] = [...MOCK_PRODUCTS]
const orders: Order[] = [
  {
    id: 11,
    totalAmount: 43000,
    status: "completed",
    createdAt: "2026-12-09T14:10:00+07:00",
    items: [
      { productId: 3, productName: "Keripik Singkong Pedas", unitPrice: 18000, qty: 1, subtotal: 18000 },
      { productId: 2, productName: "Teh Melati Celup", unitPrice: 25000, qty: 1, subtotal: 25000 },
    ],
  },
]
let nextProductId = 9
let nextOrderId = 12

export interface MockProductQuery {
  search?: string
  category?: string
  page?: number
  limit?: number
}

export function mockListProducts(query: MockProductQuery): ProductListResponse {
  const page = Math.max(1, query.page ?? 1)
  const limit = Math.min(50, Math.max(1, query.limit ?? 12))
  let filtered = products
  if (query.search) {
    const s = query.search.toLowerCase()
    filtered = filtered.filter((p) => p.name.toLowerCase().includes(s))
  }
  if (query.category) {
    filtered = filtered.filter((p) => p.category === query.category)
  }
  const total = filtered.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return {
    data: filtered.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  }
}

export function mockCategories(): CategoriesResponse {
  return { data: [...new Set(products.map((p) => p.category))] }
}

export function mockGetProduct(id: number): Product | null {
  return products.find((p) => p.id === id) ?? null
}

export function mockCreateProduct(payload: ProductPayload): Product {
  const product: Product = { id: nextProductId++, ...payload, createdAt: new Date().toISOString() }
  products.push(product)
  return product
}

export function mockUpdateProduct(id: number, payload: ProductPayload): Product | null {
  const idx = products.findIndex((p) => p.id === id)
  if (idx === -1) return null
  products[idx] = { ...products[idx], ...payload }
  return products[idx]
}

export function mockDeleteProduct(id: number): boolean {
  const idx = products.findIndex((p) => p.id === id)
  if (idx === -1) return false
  products.splice(idx, 1)
  return true
}

export const MOCK_ADMIN_EMAIL = "admin@minishop.local"
export const MOCK_ADMIN_PASSWORD = "admin123"

export const MOCK_LOGIN: LoginResponse = {
  token: "1|mock-token-phase2",
  user: { id: 1, email: MOCK_ADMIN_EMAIL, role: "admin" },
}

/** Returns Order on success, or an array of insufficient-stock items. */
export function mockCheckout(items: { productId: number; qty: number }[]):
  | { ok: true; order: Order }
  | { ok: false; insufficient: { productId: number; productName: string; requestedQty: number; availableStock: number }[] }
  | { ok: false; notFound: true } {
  for (const it of items) {
    if (!mockGetProduct(it.productId)) return { ok: false, notFound: true }
  }
  const insufficient = items
    .map((it) => {
      const p = mockGetProduct(it.productId)!
      return { productId: it.productId, productName: p.name, requestedQty: it.qty, availableStock: p.stock }
    })
    .filter((i) => i.requestedQty > i.availableStock)
  if (insufficient.length > 0) return { ok: false, insufficient }

  const orderItems = items.map((it) => {
    const p = mockGetProduct(it.productId)!
    p.stock -= it.qty
    return {
      productId: it.productId,
      productName: p.name,
      unitPrice: p.price,
      qty: it.qty,
      subtotal: p.price * it.qty,
    }
  })
  const order: Order = {
    id: nextOrderId++,
    totalAmount: orderItems.reduce((sum, i) => sum + i.subtotal, 0),
    status: "completed",
    createdAt: new Date().toISOString(),
    items: orderItems,
  }
  orders.unshift(order)
  return { ok: true, order }
}

export function mockListOrders(page = 1, limit = 20): OrderListResponse {
  const total = orders.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return {
    data: orders.slice(start, start + limit).map((o) => ({
      id: o.id,
      totalAmount: o.totalAmount,
      status: o.status,
      itemCount: o.items.reduce((n, i) => n + i.qty, 0),
      createdAt: o.createdAt,
    })),
    pagination: { page, limit, total, totalPages },
  }
}

export function mockGetOrder(id: number): Order | null {
  return orders.find((o) => o.id === id) ?? null
}
