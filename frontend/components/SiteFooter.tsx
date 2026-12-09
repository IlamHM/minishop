/**
 * Shared storefront footer — used on landing, catalog, product detail, cart,
 * and checkout success. Admin pages intentionally do not use it.
 * Credit line is subtle: small, muted, premium-consistent in both themes.
 */
export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-1 px-4 py-6 text-center text-sm text-muted-foreground">
        <span>© {new Date().getFullYear()} MiniShop</span>
        <span className="text-xs text-muted-foreground/80">
          Created by Ilham Hanzalah Mukti
        </span>
      </div>
    </footer>
  )
}
