// Mirror of docs/api-contract.md — do not add fields beyond the contract.

export interface Product {
  id: number
  name: string
  description: string
  price: number // Rupiah integer, no cents
  category: string
  imageUrl: string
  stock: number
  createdAt: string
}

export interface Pagination {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface ProductListResponse {
  data: Product[]
  pagination: Pagination
}

export interface CategoriesResponse {
  data: string[]
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  token: string
  user: {
    id: number
    email: string
    role: string
  }
}

export interface CheckoutItemRequest {
  productId: number
  qty: number
}

export interface CheckoutRequest {
  items: CheckoutItemRequest[]
}

export interface OrderItem {
  productId: number
  productName: string
  unitPrice: number
  qty: number
  subtotal: number
}

export interface Order {
  id: number
  totalAmount: number
  status: string
  createdAt: string
  items: OrderItem[]
}

export interface OrderSummary {
  id: number
  totalAmount: number
  status: string
  itemCount: number
  createdAt: string
}

export interface OrderListResponse {
  data: OrderSummary[]
  pagination: Pagination
}

export interface ProductPayload {
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  stock: number
}

export interface ApiErrorBody {
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface InsufficientStockItem {
  productId: number
  productName: string
  requestedQty: number
  availableStock: number
}

// Client-side cart item (local snapshot for display; price is re-authoritative on server)
export interface CartItem {
  productId: number
  name: string
  price: number
  imageUrl: string
  stock: number
  qty: number
}
