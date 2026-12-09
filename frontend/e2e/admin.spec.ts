import { test, expect } from "@playwright/test"
import { resetDatabase } from "./helpers"

// Skenario E2E admin (Q-02): guard tanpa login, login salah/benar, CRUD produk, list order.

test.beforeAll(() => resetDatabase())
test.afterAll(() => resetDatabase())

test("akses /admin/products tanpa login → redirect ke /admin/login", async ({ page }) => {
  await page.goto("/admin/products")
  await expect(page).toHaveURL(/\/admin\/login/)
})

test("login kredensial salah → pesan error generik", async ({ page }) => {
  await page.goto("/admin/login")
  await page.getByLabel("Email", { exact: true }).fill("admin@minishop.local")
  await page.getByLabel("Password", { exact: true }).fill("salahbanget")
  await page.getByRole("button", { name: "Masuk" }).click()
  await expect(
    page.getByRole("alert").filter({ hasText: "Email atau password salah" }),
  ).toBeVisible()
})

test("login → CRUD produk → list order", async ({ page }) => {
  // Login
  await page.goto("/admin/login")
  await page.getByLabel("Email", { exact: true }).fill("admin@minishop.local")
  await page.getByLabel("Password", { exact: true }).fill("admin123")
  await page.getByRole("button", { name: "Masuk" }).click()
  await expect(page).toHaveURL(/\/admin\/products/)

  // CREATE
  await page.getByRole("button", { name: "Tambah produk" }).first().click()
  await page.getByLabel("Nama").fill("Produk E2E QA")
  await page.getByLabel("Deskripsi").fill("Dibuat oleh Playwright")
  await page.getByLabel("Harga (Rp)").fill("15000")
  await page.getByLabel("Stok").fill("3")
  await page.getByLabel("Kategori").fill("Aksesoris")
  await page.getByRole("button", { name: "Tambah", exact: true }).click()
  await expect(page.getByRole("cell", { name: "Produk E2E QA", exact: true })).toBeVisible()

  // UPDATE
  await page.getByRole("button", { name: "Edit Produk E2E QA" }).click()
  await page.getByLabel("Nama").fill("Produk E2E QA v2")
  await page.getByRole("button", { name: "Simpan perubahan" }).click()
  await expect(page.getByRole("cell", { name: "Produk E2E QA v2", exact: true })).toBeVisible()

  // DELETE
  await page.getByRole("button", { name: "Hapus Produk E2E QA v2" }).click()
  await page.getByRole("button", { name: "Hapus", exact: true }).click()
  await expect(page.getByRole("cell", { name: "Produk E2E QA v2", exact: true })).toHaveCount(0)

  // Buat 1 order lewat API lalu cek list order admin
  const res = await page.request.post("http://localhost:8000/api/orders", {
    data: { items: [{ productId: 1, qty: 1 }] },
  })
  expect(res.status()).toBe(201)
  await page.getByRole("link", { name: "Order" }).click()
  await expect(page.getByRole("heading", { name: /Order/i }).first()).toBeVisible()
  await expect(page.getByText(/completed/i).first()).toBeVisible()
})
