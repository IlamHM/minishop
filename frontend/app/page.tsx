import Link from "next/link"
import { HeroIllustration } from "@/components/HeroIllustration"
import { Navbar } from "@/components/Navbar"
import { SiteFooter } from "@/components/SiteFooter"
import { Reveal } from "@/components/Reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ArrowRight,
  CreditCard,
  LayoutDashboard,
  Moon,
  Package,
  Search,
  ShoppingCart,
  Store,
  Zap,
} from "lucide-react"

const features = [
  {
    icon: Search,
    title: "Katalog dengan pencarian & filter",
    description:
      "Cari produk berdasarkan nama, saring per kategori, dan jelajahi dengan infinite scroll yang mulus.",
  },
  {
    icon: ShoppingCart,
    title: "Keranjang yang tersimpan",
    description:
      "Kuantitas bisa diatur, badge menunjukkan isi keranjang, dan semuanya persist di perangkatmu.",
  },
  {
    icon: CreditCard,
    title: "Checkout cepat",
    description:
      "Alur checkout ringkas dengan validasi stok — pesanan langsung tercatat begitu dikonfirmasi.",
  },
  {
    icon: LayoutDashboard,
    title: "Panel admin",
    description:
      "Kelola produk (tambah, ubah, hapus) dan pantau semua pesanan masuk dari dashboard terpadu.",
  },
  {
    icon: Moon,
    title: "Mode terang & gelap",
    description:
      "Tema mengikuti preferensi sistem dan bisa diganti kapan saja — tersimpan untuk kunjungan berikutnya.",
  },
  {
    icon: Zap,
    title: "Cepat dan ringan",
    description:
      "Scroll halus, skeleton saat memuat, dan micro-interaction yang membuat setiap aksi terasa responsif.",
  },
] as const

const steps = [
  {
    icon: Store,
    step: "1",
    title: "Jelajahi katalog",
    description: "Buka katalog, gunakan pencarian atau filter kategori untuk menemukan produk.",
  },
  {
    icon: ShoppingCart,
    step: "2",
    title: "Masukkan ke keranjang",
    description: "Tambah produk favoritmu — stok divalidasi otomatis agar tidak berlebih.",
  },
  {
    icon: CreditCard,
    step: "3",
    title: "Checkout",
    description: "Konfirmasi pesanan dan selesai. Kamu akan mendapat ringkasan pesanan langsung.",
  },
] as const

export default function LandingPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero — two-column with illustration as visual anchor */}
        <section className="border-b">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-20 sm:py-24 lg:grid-cols-2">
            <Reveal>
              <div className="flex flex-col items-start gap-6">
                <Badge variant="secondary" className="gap-1.5">
                  <Package className="size-3" aria-hidden />
                  MiniShop — demo storefront
                </Badge>
                <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
                  Belanja sederhana, terasa premium.
                </h1>
                <p className="max-w-xl text-lg text-muted-foreground text-pretty">
                  MiniShop adalah storefront lengkap: katalog produk, keranjang, checkout
                  cepat, dan panel admin — semuanya dalam satu aplikasi yang ringan dan cepat.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    size="lg"
                    asChild
                    className="transition-transform hover:scale-105 active:scale-95"
                  >
                    <Link href="/catalog">
                      Lihat Katalog <ArrowRight />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/admin/products">Panel Admin</Link>
                  </Button>
                </div>
              </div>
            </Reveal>
            <Reveal delay={150}>
              <HeroIllustration />
            </Reveal>
          </div>
        </section>

        {/* Feature highlights — 6 cards covering all real app capabilities */}
        <section>
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight">Apa yang ada di MiniShop</h2>
              <p className="mt-1 text-muted-foreground">
                Fitur riil yang bisa langsung kamu coba — tanpa janji berlebihan.
              </p>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f, i) => (
                <Reveal key={f.title} delay={(i % 3) * 80}>
                  <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                    <CardHeader>
                      <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                        <f.icon className="size-5" aria-hidden />
                      </span>
                      <CardTitle className="text-base">{f.title}</CardTitle>
                      <CardDescription>{f.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* How it works — 3 steps */}
        <section className="border-t bg-muted/40">
          <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:py-20">
            <Reveal>
              <h2 className="text-2xl font-bold tracking-tight">Mulai dalam 3 langkah</h2>
              <p className="mt-1 text-muted-foreground">
                Dari katalog sampai pesanan selesai — tanpa akun, tanpa ribet.
              </p>
            </Reveal>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {steps.map((s, i) => (
                <Reveal key={s.step} delay={i * 100}>
                  <Card className="h-full">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                          {s.step}
                        </span>
                        <s.icon className="size-5 text-muted-foreground" aria-hidden />
                      </div>
                      <CardTitle className="text-base">{s.title}</CardTitle>
                      <CardDescription>{s.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12 flex justify-center">
              <Button
                size="lg"
                variant="secondary"
                asChild
                className="transition-transform hover:scale-105 active:scale-95"
              >
                <Link href="/catalog">
                  Mulai belanja <ArrowRight />
                </Link>
              </Button>
            </Reveal>
          </div>
        </section>

        {/* Tech note strip — small detail that signals craft */}
        <section className="border-t">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-center gap-2 px-4 py-6 text-xs text-muted-foreground">
            <span>Dibangun dengan Next.js 16</span>
            <span aria-hidden>•</span>
            <span>React 19</span>
            <span aria-hidden>•</span>
            <span>Tailwind CSS v4</span>
            <span aria-hidden>•</span>
            <span>Lenis smooth scroll</span>
            <span aria-hidden>•</span>
            <span>Mode terang & gelap</span>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
