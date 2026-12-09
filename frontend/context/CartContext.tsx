"use client"

import * as React from "react"
import type { CartItem } from "@/lib/types"

const STORAGE_KEY = "minishop_cart"

interface CartState {
  items: CartItem[]
}

type CartAction =
  | { type: "hydrate"; items: CartItem[] }
  | { type: "add"; item: Omit<CartItem, "qty">; qty: number }
  | { type: "setQty"; productId: number; qty: number; stock: number }
  | { type: "remove"; productId: number }
  | { type: "clear" }

function reducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "hydrate":
      return { items: action.items }
    case "add": {
      const existing = state.items.find((i) => i.productId === action.item.productId)
      if (existing) {
        // cap by stock (client-side UX constraint; server is authoritative)
        const qty = Math.min(existing.qty + action.qty, existing.stock)
        return {
          items: state.items.map((i) =>
            i.productId === action.item.productId ? { ...i, qty } : i,
          ),
        }
      }
      const qty = Math.min(action.qty, action.item.stock)
      return { items: [...state.items, { ...action.item, qty }] }
    }
    case "setQty": {
      if (action.qty <= 0) {
        return { items: state.items.filter((i) => i.productId !== action.productId) }
      }
      const qty = Math.min(action.qty, action.stock)
      return {
        items: state.items.map((i) =>
          i.productId === action.productId ? { ...i, qty } : i,
        ),
      }
    }
    case "remove":
      return { items: state.items.filter((i) => i.productId !== action.productId) }
    case "clear":
      return { items: [] }
    default:
      return state
  }
}

interface CartContextValue {
  items: CartItem[]
  hydrated: boolean
  itemCount: number
  subtotal: number
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void
  setQty: (productId: number, qty: number, stock: number) => void
  removeItem: (productId: number) => void
  clearCart: () => void
  getQty: (productId: number) => number
}

const CartContext = React.createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, { items: [] })
  const [hydrated, setHydrated] = React.useState(false)

  // Load persisted cart once on mount (client-only; avoids hydration mismatch).
  // setState here is intentional: synchronizing React state with external
  // localStorage — the exact "synchronize with external system" use-case.
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[]
        if (Array.isArray(parsed)) dispatch({ type: "hydrate", items: parsed })
      }
    } catch {
      // corrupted storage — start fresh
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with localStorage on mount
    setHydrated(true)
  }, [])

  // Persist on every change after hydration
  React.useEffect(() => {
    if (!hydrated) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
  }, [state.items, hydrated])

  const value = React.useMemo<CartContextValue>(() => {
    const itemCount = state.items.reduce((n, i) => n + i.qty, 0)
    const subtotal = state.items.reduce((sum, i) => sum + i.price * i.qty, 0)
    return {
      items: state.items,
      hydrated,
      itemCount,
      subtotal,
      addItem: (item, qty = 1) => dispatch({ type: "add", item, qty }),
      setQty: (productId, qty, stock) => dispatch({ type: "setQty", productId, qty, stock }),
      removeItem: (productId) => dispatch({ type: "remove", productId }),
      clearCart: () => dispatch({ type: "clear" }),
      getQty: (productId) => state.items.find((i) => i.productId === productId)?.qty ?? 0,
    }
  }, [state.items, hydrated])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = React.useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}
