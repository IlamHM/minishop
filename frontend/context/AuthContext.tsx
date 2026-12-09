"use client"

import * as React from "react"
import { login as apiLogin } from "@/lib/api"
import type { LoginResponse } from "@/lib/types"

const TOKEN_KEY = "minishop_token"
const USER_KEY = "minishop_user"

interface AuthUser {
  id: number
  email: string
  role: string
}

interface AuthContextValue {
  token: string | null
  user: AuthUser | null
  hydrated: boolean
  login: (email: string, password: string) => Promise<LoginResponse>
  logout: () => void
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = React.useState<string | null>(null)
  const [user, setUser] = React.useState<AuthUser | null>(null)
  const [hydrated, setHydrated] = React.useState(false)

  // Sync React state with external localStorage once on mount — the
  // "synchronize with external system" use-case, intentional setState.
  React.useEffect(() => {
    try {
      const t = localStorage.getItem(TOKEN_KEY)
      const u = localStorage.getItem(USER_KEY)
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with localStorage on mount
      if (t) setToken(t)
       
      if (u) setUser(JSON.parse(u) as AuthUser)
    } catch {
      // ignore corrupted storage
    }
     
    setHydrated(true)
  }, [])

  const value = React.useMemo<AuthContextValue>(
    () => ({
      token,
      user,
      hydrated,
      login: async (email, password) => {
        const res = await apiLogin({ email, password })
        setToken(res.token)
        setUser(res.user)
        localStorage.setItem(TOKEN_KEY, res.token)
        localStorage.setItem(USER_KEY, JSON.stringify(res.user))
        return res
      },
      logout: () => {
        setToken(null)
        setUser(null)
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(USER_KEY)
      },
    }),
    [token, user, hydrated],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
