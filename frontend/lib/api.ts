import type {
  ApiErrorBody,
  CategoriesResponse,
  CheckoutRequest,
  InsufficientStockItem,
  LoginRequest,
  LoginResponse,
  Order,
  OrderListResponse,
  Product,
  ProductListResponse,
  ProductPayload,
} from "./types"
import {
  MOCK_ADMIN_EMAIL,
  MOCK_ADMIN_PASSWORD,
  MOCK_LOGIN,
  mockCategories,
  mockCheckout,
  mockCreateProduct,
  mockDeleteProduct,
  mockGetOrder,
  mockGetProduct,
  mockListOrders,
  mockListProducts,
  mockUpdateProduct,
} from "./mock-data"

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api"
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false"

/**
 * Normalized error type — every caller handles exactly one shape:
 * `{ code, message, details }` per api-contract.md.
 */
export class ApiError extends Error {
  code: string
  status: number
  details?: Record<string, unknown>

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = "ApiError"
    this.code = body.code
    this.status = status
    this.details = body.details
  }

  /** 409 INSUFFICIENT_STOCK — typed accessor for details.items */
  get insufficientItems(): InsufficientStockItem[] {
    if (this.code !== "INSUFFICIENT_STOCK") return []
    const items = this.details?.items
    return Array.isArray(items) ? (items as InsufficientStockItem[]) : []
  }
}

function makeError(status: number, code: string, message: string, details?: Record<string, unknown>): ApiError {
  return new ApiError(status, { code, message, details })
}

async function simulateLatency() {
  await new Promise((r) => setTimeout(r, 250))
}

function validateToken(token: string | null) {
  if (!token) throw makeError(401, "UNAUTHORIZED", "Token tidak ada atau tidak valid")
  // In mock mode any token accepted; 403 is unreachable because the only seeded
  // user is admin. Real backend will return 403 for non-admin roles.
  if (token === "mock-non-admin") throw makeError(403, "FORBIDDEN", "Akses hanya untuk admin")
}

async function request<T>(path: string, init?: RequestInit, token?: string | null): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" }
  if (token) headers["Authorization"] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string>) },
  })

  if (res.status === 204) return undefined as T

  let body: unknown
  try {
    body = await res.json()
  } catch {
    throw makeError(res.status, "BAD_REQUEST", "Response bukan JSON valid")
  }

  if (!res.ok) {
    const errBody = (body as { error?: ApiErrorBody }).error
    if (errBody) throw new ApiError(res.status, errBody)
    throw makeError(res.status, "INTERNAL_ERROR", "Terjadi kesalahan tak terduga")
  }
  return body as T
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  if (USE_MOCK) {
    await simulateLatency()
    if (!payload.email || !payload.password) {
      throw makeError(422, "VALIDATION_ERROR", "Email dan password wajib diisi", {
        ...(!payload.email ? { email: ["email wajib diisi"] } : {}),
        ...(!payload.password ? { password: ["password wajib diisi"] } : {}),
      })
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(payload.email)) {
      throw makeError(422, "VALIDATION_ERROR", "Format email tidak valid", { email: ["format email tidak valid"] })
    }
    if (payload.email === MOCK_ADMIN_EMAIL && payload.password === MOCK_ADMIN_PASSWORD) {
      return MOCK_LOGIN
    }
    throw makeError(401, "UNAUTHORIZED", "Kredensial salah")
  }
  return request<LoginResponse>("/auth/login", { method: "POST", body: JSON.stringify(payload) })
}

// ---------------------------------------------------------------------------
// Products — public
// ---------------------------------------------------------------------------

export interface GetProductsParams {
  search?: string
  category?: string
  page?: number
  limit?: number
}

export async function getProducts(params: GetProductsParams = {}): Promise<ProductListResponse> {
  if (USE_MOCK) {
    await simulateLatency()
    return mockListProducts(params)
  }
  const qs = new URLSearchParams()
  if (params.search) qs.set("search", params.search)
  if (params.category) qs.set("category", params.category)
  if (params.page) qs.set("page", String(params.page))
  if (params.limit) qs.set("limit", String(params.limit))
  const suffix = qs.toString() ? `?${qs.toString()}` : ""
  return request<ProductListResponse>(`/products${suffix}`)
}

export async function getCategories(): Promise<CategoriesResponse> {
  if (USE_MOCK) {
    await simulateLatency()
    return mockCategories()
  }
  return request<CategoriesResponse>("/products/categories")
}

export async function getProduct(id: number): Promise<Product> {
  if (USE_MOCK) {
    await simulateLatency()
    const p = mockGetProduct(id)
    if (!p) throw makeError(404, "NOT_FOUND", "Produk tidak ditemukan")
    return p
  }
  return request<Product>(`/products/${id}`)
}

// ---------------------------------------------------------------------------
// Products — admin (token required)
// ---------------------------------------------------------------------------

export async function createProduct(payload: ProductPayload, token: string | null): Promise<Product> {
  if (USE_MOCK) {
    await simulateLatency()
    validateToken(token)
    validateProductPayload(payload)
    return mockCreateProduct(payload)
  }
  return request<Product>("/admin/products", { method: "POST", body: JSON.stringify(payload) }, token)
}

export async function updateProduct(id: number, payload: ProductPayload, token: string | null): Promise<Product> {
  if (USE_MOCK) {
    await simulateLatency()
    validateToken(token)
    validateProductPayload(payload)
    const updated = mockUpdateProduct(id, payload)
    if (!updated) throw makeError(404, "NOT_FOUND", "Produk tidak ditemukan")
    return updated
  }
  return request<Product>(`/admin/products/${id}`, { method: "PUT", body: JSON.stringify(payload) }, token)
}

export async function deleteProduct(id: number, token: string | null): Promise<void> {
  if (USE_MOCK) {
    await simulateLatency()
    validateToken(token)
    if (!mockDeleteProduct(id)) throw makeError(404, "NOT_FOUND", "Produk tidak ditemukan")
    return
  }
  return request<void>(`/admin/products/${id}`, { method: "DELETE" }, token)
}

function validateProductPayload(p: ProductPayload) {
  const details: Record<string, string[]> = {}
  if (!p.name) details.name = ["name wajib diisi"]
  else if (p.name.length > 200) details.name = ["maksimal 200 karakter"]
  if (p.price == null || p.price < 0 || !Number.isInteger(p.price)) details.price = ["harus integer ≥ 0"]
  if (p.stock == null || p.stock < 0 || !Number.isInteger(p.stock)) details.stock = ["harus integer ≥ 0"]
  if (!p.category) details.category = ["category wajib diisi"]
  else if (p.category.length > 100) details.category = ["maksimal 100 karakter"]
  if (p.imageUrl && !/^https?:\/\/.+/.test(p.imageUrl)) details.imageUrl = ["harus URL valid"]
  if (p.description && p.description.length > 2000) details.description = ["maksimal 2000 karakter"]
  if (Object.keys(details).length > 0) {
    throw makeError(422, "VALIDATION_ERROR", "Validasi gagal", details)
  }
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export async function checkout(payload: CheckoutRequest): Promise<Order> {
  if (USE_MOCK) {
    await simulateLatency()
    if (!payload.items || payload.items.length === 0) {
      throw makeError(422, "VALIDATION_ERROR", "items tidak boleh kosong", { items: ["minimal 1 item"] })
    }
    if (payload.items.length > 50) {
      throw makeError(422, "VALIDATION_ERROR", "maksimal 50 item", { items: ["maksimal 50 item"] })
    }
    const invalidQty = payload.items.filter((i) => !Number.isInteger(i.qty) || i.qty < 1)
    if (invalidQty.length > 0) {
      throw makeError(422, "VALIDATION_ERROR", "qty harus integer ≥ 1", { qty: ["harus minimal 1"] })
    }
    const result = mockCheckout(payload.items)
    if (!result.ok) {
      if ("notFound" in result) throw makeError(404, "NOT_FOUND", "Salah satu produk tidak ditemukan")
      throw makeError(409, "INSUFFICIENT_STOCK", "Stok tidak mencukupi untuk beberapa produk", {
        items: result.insufficient,
      })
    }
    return result.order
  }
  return request<Order>("/orders", { method: "POST", body: JSON.stringify(payload) })
}

export async function getOrders(page = 1, limit = 20, token?: string | null): Promise<OrderListResponse> {
  if (USE_MOCK) {
    await simulateLatency()
    validateToken(token ?? null)
    return mockListOrders(page, limit)
  }
  return request<OrderListResponse>(`/admin/orders?page=${page}&limit=${limit}`, undefined, token)
}

export async function getOrder(id: number, token?: string | null): Promise<Order> {
  if (USE_MOCK) {
    await simulateLatency()
    validateToken(token ?? null)
    const o = mockGetOrder(id)
    if (!o) throw makeError(404, "NOT_FOUND", "Order tidak ditemukan")
    return o
  }
  return request<Order>(`/admin/orders/${id}`, undefined, token)
}
