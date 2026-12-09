import { Geist_Mono, Instrument_Sans } from "next/font/google"

import "./globals.css"
// Vendored from lenis/dist/lenis.css (app/lenis.css) — required so Radix's
// scroll lock (overflow:hidden on <html>) works correctly alongside Lenis.
// Without it, Lenis's internal `height:100%` on <html> + overflow:hidden
// collapses the scrollable area (content disappears / scrollbar behaves
// erratically). See components/ui/select.tsx note.
import "./lenis.css"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { CartProvider } from "@/context/CartContext"
import { AuthProvider } from "@/context/AuthContext"
import { LenisProvider } from "@/lib/lenis"
import { cn } from "@/lib/utils";

const instrumentSans = Instrument_Sans({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

// Anti-FOUC inline script: resolves the theme (localStorage override, else
// system preference) and applies the .dark class BEFORE first paint.
const themeInitScript = `(function(){try{var t=localStorage.getItem("minishop_theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.style.colorScheme=t}catch(e){}})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", instrumentSans.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <ThemeProvider>
          <LenisProvider>
            <CartProvider>
              <AuthProvider>
                <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
              </AuthProvider>
            </CartProvider>
          </LenisProvider>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
