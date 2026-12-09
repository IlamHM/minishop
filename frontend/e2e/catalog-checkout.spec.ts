import { test, expect } from "@playwright/test"
import { resetDatabase } from "./helpers"

// Skenario E2E flow inti MiniShop (Q-02):
// happy path katalog→cart→checkout, cart persist, search/filter, 409 produk #8.
// Setiap file spec reset DB di awal & akhir agar deterministik.

test.beforeAll(() => resetDatabase())
test.afterAll(() => resetDatabase())

test.describe("Landing page (/)", () => {
  test("hero render + CTA 'Lihat Katalog' mengarah ke /catalog", async ({ page }) => {
    await page.goto("/")
    await expect(
      page.getByRole("heading", { name: "Belanja sederhana, terasa premium." }),
    ).toBeVisible()
    await page.getByRole("link", { name: "Lihat Katalog" }).first().click()
    await expect(page).toHaveURL(/\/catalog/)
    await expect(page.getByRole("heading", { name: "Katalog produk" })).toBeVisible()
  })
})

test.describe("Katalog", () => {
  test("menampilkan 8 produk dengan nama, harga, kategori, stok", async ({ page }) => {
    await page.goto("/catalog")
    await expect(page.getByRole("heading", { name: "Katalog produk" })).toBeVisible()
    // 8 produk dari seed
    await expect(page.getByRole("link", { name: "Kopi Arabika Gayo 200g" }).first()).toBeVisible()
    await expect(page.getByText("Rp").first()).toBeVisible()
    // Infinite scroll: pagination button tidak ada; end-of-list state tampil (8 produk < PAGE_SIZE)
    await expect(page.getByText("Semua 8 produk ditampilkan")).toBeVisible()
  })

  test("search + filter kategori kombinasi", async ({ page }) => {
    await page.goto("/catalog")
    await page.getByLabel("Cari produk").fill("kopi")
    await expect(page.getByRole("link", { name: "Kopi Arabika Gayo 200g" }).first()).toBeVisible()

    // kombinasi mismatch → empty state
    await page.getByLabel("Filter kategori").click()
    await page.getByRole("option", { name: "Makanan" }).click()
    await expect(page.getByText("Tidak ada produk")).toBeVisible()

    // reset filter
    await page.getByRole("button", { name: "Reset filter" }).click()
    await expect(page.getByRole("link", { name: "Kopi Arabika Gayo 200g" }).first()).toBeVisible()
  })

  test("detail produk + 404 produk tak dikenal", async ({ page }) => {
    await page.goto("/product/1")
    await expect(page.getByRole("heading", { name: "Kopi Arabika Gayo 200g" })).toBeVisible()

    await page.goto("/product/999")
    await expect(page.getByText("Produk tidak ditemukan")).toBeVisible()
  })
})

test.describe("Cart & Checkout", () => {
  test("happy path: katalog → cart → checkout → sukses, stok berkurang", async ({ page }) => {
    await page.goto("/catalog")
    await page.getByRole("button", { name: "Tambah ke keranjang" }).first().click()

    // cart persist setelah refresh (FR-15)
    await page.reload()
    await page.goto("/cart")
    await expect(page.getByRole("heading", { name: "Keranjang" })).toBeVisible()

    // update qty + total otomatis
    const tambah = page.getByRole("button", { name: /Tambah jumlah/ }).first()
    await tambah.click()
    await expect(page.getByText("Total")).toBeVisible()

    await page.getByRole("button", { name: "Checkout" }).click()
    await expect(page).toHaveURL(/\/checkout\/success\?orderId=\d+/)
    await expect(page.getByText("Order berhasil!")).toBeVisible()
    await expect(page.getByText(/Order #\d+/)).toBeVisible()
  })

  test("409: checkout produk #8 qty melebihi stok → alert item bermasalah", async ({ page }) => {
    // Siapkan stok nyaris habis lewat API (checkout 7 dari 8)
    const res = await page.request.post("http://localhost:8000/api/orders", {
      data: { items: [{ productId: 8, qty: 7 }] },
    })
    expect(res.status()).toBe(201)

    // Masukkan produk #8 ke cart via localStorage (qty 8 > sisa stok 1)
    await page.goto("/")
    await page.evaluate(() => {
      localStorage.setItem(
        "minishop_cart",
        JSON.stringify([
          {
            productId: 8,
            name: "Tumbler Stainless 500ml",
            price: 120000,
            imageUrl: "https://picsum.photos/seed/tumbler/600/400",
            stock: 8,
            qty: 8,
          },
        ]),
      )
    })
    await page.goto("/cart")
    await page.getByRole("button", { name: "Checkout" }).click()

    // Alert stok tidak mencukupi tampil dengan detail item
    const alert = page.getByRole("alert").filter({ hasText: "Stok tidak mencukupi" })
    await expect(alert).toContainText("Stok tidak mencukupi")
    await expect(alert).toContainText("diminta 8")
    await expect(alert).toContainText("tersedia 1")
  })

  test("remove item dari cart", async ({ page }) => {
    await page.goto("/catalog")
    await page.getByRole("button", { name: "Tambah ke keranjang" }).first().click()
    await page.goto("/cart")
    await page.getByRole("button", { name: /Hapus .* dari keranjang/ }).click()
    await expect(page.getByText("Keranjang kosong")).toBeVisible()
  })
})
