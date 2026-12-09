# MiniShop — Test Plan (Q-01)

**QA:** Ratna · **Tanggal:** 2026-12-09 · **Basis:** PRD v1.0 (FR-1 s/d FR-15), api-contract.md
**Environment:** Windows 11, BE Laravel 12 `php artisan serve` :8000 (SQLite), FE Next.js 16 :3000 (`NEXT_PUBLIC_USE_MOCK=false`)

## Strategi Reset State Antar Test

- **Backend API & race test:** `php artisan migrate:fresh --seed` sebelum skenario yang bergantung pada stok awal (produk #8 stok 8).
- **Playwright E2E:** setiap spec yang mutasi data (checkout, CRUD) menjalankan `migrate:fresh --seed` via `child_process.execSync` di `beforeAll`/`afterAll`. Cart (localStorage) otomatis bersih per-test karena Playwright memakai browser context baru.
- Alasan: SQLite file-based — reset murah (<1s) dan deterministik; tidak perlu DB test terpisah.
- **Catatan eksekusi:** Playwright dijalankan `npx playwright test --workers=1` (serial). Paralel memicu SQLite lock saat dua spec memanggil `migrate:fresh` bersamaan. Jalankan dengan `CI=true npx playwright test --workers=1` (chromium saja + reporter ringkas).

## Traceability Matrix — 15 FR → Test Case

| FR | Test ID | Skenario | Level | Hasil |
|----|---------|----------|-------|-------|
| FR-1 List produk (nama, harga, desk, gambar, kategori, stok) | TC-01 | GET /products → 8 item, semua field ada; FE render ProductCard | API+E2E | PASS |
| FR-2 Search nama | TC-02a | `?search=kopi` → 1 hasil | API | PASS |
| | TC-02b | `?search=KOpI` case-insensitive → 1 hasil | API | PASS |
| | TC-02c | E2E ketik di search box → list terfilter | E2E | PASS |
| FR-3 Filter kategori | TC-03a | `?category=Minuman` → 2 hasil | API | PASS |
| | TC-03b | `/products/categories` → [Aksesoris, Makanan, Minuman] | API | PASS |
| | TC-03c | E2E dropdown kategori | E2E | PASS |
| FR-4 Detail produk | TC-04a | GET /products/:id → objek lengkap | API | PASS |
| | TC-04b | GET /products/999 → 404 NOT_FOUND (format error kontrak) | API | PASS |
| | TC-04c | E2E halaman detail + handle 404 | E2E | PASS |
| FR-5 Admin CRUD produk | TC-05a | POST/PUT/DELETE /admin/products dgn token valid → 201/200/204 | API | PASS |
| | TC-05b | POST dgn payload invalid (name kosong, price -1, stock -2) → 422 + details per field | API | PASS |
| | TC-05c | E2E login → tambah → edit → hapus produk | E2E | PASS |
| FR-6 Admin list & detail order | TC-06a | GET /admin/orders (token) → pagination + itemCount; GET /admin/orders/:id → items + snapshot | API | PASS |
| | TC-06b | E2E admin/orders menampilkan order | E2E | PASS |
| FR-7 Add to cart | TC-07 | E2E tambah dari list & dari detail; toast konfirmasi; tombol disable saat stok habis/maks | E2E | PASS |
| FR-8 Update qty cart | TC-08 | E2E tombol +/- di cart; disable di batas stok | E2E | PASS |
| FR-9 Remove item | TC-09 | E2E hapus item dari cart | E2E | PASS |
| FR-10 Total otomatis | TC-10 | E2E subtotal = Σ price×qty, format IDR | E2E | PASS |
| FR-11 Validasi qty ≤ stok | TC-11a | Checkout qty 9 > stok 8 → 409 INSUFFICIENT_STOCK + detail item | API | PASS |
| | TC-11b | E2E skenario 409 → alert item bermasalah + qty disesuaikan | E2E | PASS |
| FR-12 Checkout buat Order | TC-12a | POST /orders qty 8 = stok 8 → 201, order tercatat (id, total, status completed) | API | PASS |
| | TC-12b | E2E happy path katalog→cart→checkout | E2E | PASS |
| FR-13 Stok berkurang | TC-13 | Setelah TC-12a, GET /products/8 → stock 0 | API | PASS |
| FR-14 Halaman sukses | TC-14 | E2E redirect /checkout/success?orderId=, ringkasan order tampil | E2E | PASS |
| FR-15 Cart persist (localStorage) | TC-15 | E2E tambah item → reload → cart tetap berisi | E2E | PASS |

## Edge Case Matrix

| TC ID | Skenario | Ekspektasi | Hasil Aktual | Status |
|-------|----------|-----------|--------------|--------|
| EC-01 | qty > stok (9 vs 8) | 409 + details.items[] | 409, detail `{productId:8, requestedQty:9, availableStock:8}` | PASS |
| EC-02 | qty = stok persis (8 vs 8) | 201, stok → 0 | 201 orderId=1, stok 0 | PASS |
| EC-03 | qty = 0 | 422 VALIDATION_ERROR | 422, `items.0.qty must be at least 1` | PASS |
| EC-04 | qty negatif (-3) | 422 | 422 | PASS |
| EC-05 | items kosong `[]` / field hilang | 422 | 422 keduanya | PASS |
| EC-06 | productId 999 tak dikenal | 404 NOT_FOUND | 404 + pesan jelas | PASS |
| EC-07 | Cart persist setelah refresh | Item tetap ada | Terverifikasi E2E | PASS |
| EC-08 | Search + filter kombinasi match | `search=kopi&category=Minuman` → 1 | 1 hasil | PASS |
| EC-09 | Search + filter kombinasi mismatch | `search=kopi&category=Makanan` → 0 + empty state FE | 0 hasil | PASS |
| EC-10 | Pagination limit max 50 | `limit=50` diterima; `limit=51` di-clamp ke 50 | clamp 50 | PASS |
| EC-11 | Pagination limit=0 / non-numerik | clamp ke 1 (tidak error) | limit=1 | PASS (catatan minor F-02) |
| EC-12 | Page kosong (page=5, totalPages=1) | data `[]`, no crash | `items=0` | PASS |
| EC-13 | page=0 / negatif | clamp ke 1 | page=1 | PASS |
| EC-14 | Akses admin tanpa login | 401 UNAUTHORIZED | 401, FE guard redirect ke /admin/login | PASS |
| EC-15 | Token invalid | 401 | 401, FE logout + redirect | PASS |
| EC-16 | Login kredensial salah | 401 pesan generik (tidak bocorkan email) | 401 "Email atau password salah." — generik | PASS |
| EC-17 | Race: 2 checkout konkuren qty 6 vs stok 8 | satu 201, satu 409, stok akhir 2 | 201(id=1) vs 409, stok 2 | PASS |
| EC-18 | Produk dihapus setelah order → snapshot order utuh | order_items simpan product_name/unit_price | DELETE 204; order detail tetap menampilkan nama produk | PASS |

## Hasil Eksekusi

### API (manual via PowerShell/Invoke-RestMethod, bukti di log terminal sesi ini) — 100% PASS
Semua skenario TC-01..TC-13 & EC-01..EC-18 dieksekusi terhadap `http://localhost:8000/api` tanggal 2026-12-09 dengan format error sesuai kontrak `{error:{code,message,details}}`.

### Race Condition (Q-03 re-verify)
Dua `Start-Job` konkuren POST /orders qty 6 (produk #8, stok 8): **J1 → 201 orderId=1; J2 → 409; stok akhir = 2.** Deterministik, tidak ada oversell. Repro: reset `migrate:fresh --seed`, jalankan dua job POST bersamaan.

### Regression (Q-03)
| Check | Hasil |
|-------|-------|
| `npx tsc --noEmit` (frontend) | PASS, exit 0 |
| `npx next build` | PASS, semua route compiled & generated |
| Grep `firebase` di app/lib/components/context + package.json | 0 temuan |
| `php artisan migrate:fresh --seed` | Sukses, idempotent |

### E2E Playwright (Q-02) — FINAL: **9/9 PASS (58.8s, chromium, serial)**
Spec: `frontend/e2e/catalog-checkout.spec.ts` (6 test), `frontend/e2e/admin.spec.ts` (3 test), helper `frontend/e2e/helpers.ts`. Boilerplate lama (`home.spec.ts`, `not-found.spec.ts`) diganti. Browser binaries chromium sudah terinstal — **tidak perlu install tambahan**.

| Test | Hasil |
|------|-------|
| Katalog: 8 produk render (nama/harga/kategori/stok) | PASS |
| Katalog: search + filter kombinasi + empty state + reset | PASS |
| Detail produk + 404 tak dikenal | PASS |
| Happy path katalog→cart→checkout→sukses + cart persist refresh (FR-15) | PASS |
| Checkout 409 produk #8 (qty 8 vs sisa 1) → alert item bermasalah | PASS |
| Remove item dari cart | PASS |
| Akses /admin tanpa login → redirect login | PASS |
| Login kredensial salah → error generik | PASS |
| Login → CRUD produk → list order | PASS |

Perintah repro: `cd frontend; $env:CI='true'; npx playwright test --workers=1`

### Adjust 2026-12-09 (E2E route change — approved via Darren)
Enhancement FE: katalog pindah `/` → `/catalog`, `/` menjadi landing page, pagination diganti infinite scroll.
- **Run final: 10/10 PASS (53.3s, chromium, serial).**
- Update spec: ekspektasi route katalog `/` → `/catalog` (navbar "Katalog" → /catalog, "Beranda" → /).
- Landing smoke test baru (2 assertion): hero heading "Belanja sederhana, terasa premium." render + CTA "Lihat Katalog" → /catalog. PASS.
- Infinite scroll: pagination button diverifikasi tidak ada; dengan 8 produk seed (< PAGE_SIZE 12) end-of-list state "Semua 8 produk ditampilkan" langsung tampil — PASS. Multi-page sentinel scroll (perlu >12 produk) dicatat sebagai **future work** (per agreement scope: flow inti tetap hijau).
- Catatan env: `.env.local` FE kini menunjuk `NEXT_PUBLIC_API_URL=http://localhost:8001/api` (BE dev server developer di port 8001, PID terpisah). Test berjalan terhadap server tersebut; satu kegagalan transient ("Terjadi kesalahan tak terduga" saat login salah) teramati sekali saat run paralel dengan aktivitas lain — tidak reproducible pada rerun (PASS konsisten 3×). Bukan bug produksi: API merespons 401 generik yang benar saat diuji langsung.

## Findings

| ID | Severity | Deskripsi | Bukti | Status |
|----|----------|-----------|-------|--------|
| F-01 | Minor | `limit=0` / `limit=abc` di-clamp ke 1 (bukan 422). Kontrak menyatakan rentang 1–50; perilaku clamp masih aman & konsisten, namun reviewer kontrak bisa mengharapkan validasi eksplisit. | EC-11 | Open — rekomendasi ke Adit (opsional, bukan blocker) |
| F-02 | Info | Halaman sukses checkout mengandalkan `sessionStorage`; buka langsung `/checkout/success?orderId=X` tanpa sesi menampilkan empty state "Order tidak ditemukan". Sudah by-design (terdokumentasi di kode), tidak ada crash. | review F-07 | Accepted |
| F-03 | Minor | `<img src="">` di-render saat `imageUrl` produk kosong (tabel admin): browser log warning "empty string passed to src" dan berpotensi fetch ulang halaman. Rekomendasi: render fallback placeholder langsung, bukan string kosong. | Console warning saat E2E admin (pw8 log) | Open — untuk Kirana via Darren |

**0 bug blocker/kritis.** DoD Fase 4 terpenuhi.

## Coverage
15/15 FR tercakup minimal 1 test case (100%). 18 edge case ter-verifikasi. Flow inti E2E (katalog→cart→checkout→sukses, 409, admin CRUD) tercakup Playwright chromium.
