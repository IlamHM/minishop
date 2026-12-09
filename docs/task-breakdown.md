# MiniShop — Task Breakdown (WBS)

**PM:** Sinta · **Tanggal:** 2026-12-09
**Sumber desain (locked):** `docs/architecture.md`, `docs/api-contract.md`, `docs/database-schema.md`, `study-case-technical-test.md`
**Target repo:** https://github.com/IlamHM/minishop.git (monorepo `frontend/` + `backend/`)

> Scope hanya study case. Deployment = opsional (nilai plus), lokal jalan adalah prioritas.

**Asumsi estimasi:** 1 specialist penuh waktu per task; task disusun agar ≤ 1 hari kerja. Buffer 25–30% per fase (risk-averse). Estimasi dalam satuan jam kerja (h) — belum termasuk buffer, buffer dicantumkan per fase.

---

## Fase 0 — Setup (bisa paralel)

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| S-01 | Inisialisasi monorepo | Buat struktur `frontend/` + `backend/` di `e:\Pribadi\ATG`, siapkan `.gitignore` root (node_modules, vendor, .env, database.sqlite). **Belum git init** — git init masuk fase Delivery. | Nanda | 1h | — |
| S-02 | Scaffold backend Laravel | `composer create-project laravel/laravel backend` (11/12, PHP 8.2+), buat `database/database.sqlite` kosong, konfigurasi `.env` (`DB_CONNECTION=sqlite`, `FRONTEND_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`), tulis `.env.example`. | Adit | 2h | S-01 |
| S-03 | Scaffold frontend dari boilerplate | Clone `moyen-boilerplate` ke `frontend/`, **drop total Firebase auth + Firestore** (dependency, config, pemakaian), install deps, pastikan `npm run dev` jalan kosong. | Kirana | 3h | S-01 |
| S-04 | Smoke test env lokal | Verifikasi `php artisan serve` (port 8000) dan `next dev` (port 3000) jalan berdampingan. | Bimo | 1h | S-02, S-03 |

**DoD Fase 0:** Kedua app boot lokal tanpa error; tidak ada sisa import Firebase di `frontend/`; `.env.example` backend lengkap.

---

## Fase 1 — Backend

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| B-01 | Migration 4 tabel | `users` (+kolom `role`), `products`, `orders`, `order_items` sesuai DDL di database-schema.md (CHECK constraints, index `idx_products_*`, FK `ON DELETE CASCADE/SET NULL`). | Adit | 3h | S-02 |
| B-02 | Seeder idempotent | `UserSeeder` (admin dari env, `Hash::make`) + `ProductSeeder` (8 produk dummy sesuai tabel schema, picsum image, produk #8 stok 8). Cek `count()===0` agar idempotent. | Adit | 2h | B-01 |
| B-03 | Sanctum + login | Install Sanctum, `LoginRequest`, `AuthController@login` (token tanpa expiry), middleware `EnsureUserIsAdmin`. Logout **opsional — ditunda**. | Adit | 3h | B-02 |
| B-04 | Products publik API | `GET /products` (search LIKE name, filter category, pagination page/limit 1–50), `GET /products/categories`, `GET /products/:id`. Response sesuai kontrak (tanpa wrapper sukses). | Adit | 3h | B-01 |
| B-05 | Products admin API 🔒 | `POST/PUT/DELETE /admin/products` + `StoreProductRequest` (validasi sesuai kontrak), route group `auth:sanctum` + admin. | Adit | 3h | B-03, B-04 |
| B-06 | Checkout (inti) | `CheckoutRequest` + `CheckoutService`: `DB::transaction`, conditional decrement atomik `where('stock','>=',$qty)`, snapshot harga dari DB, rollback + `409 INSUFFICIENT_STOCK` dgn detail item, `404` productId tak dikenal. | Adit | 4h | B-01 |
| B-07 | Orders admin API 🔒 | `GET /admin/orders` (pagination, itemCount, urut terbaru), `GET /admin/orders/:id` (dengan items). | Adit | 2h | B-03, B-06 |
| B-08 | Error normalisasi + CORS | Handler exception → format `{error:{code,message,details}}` untuk semua kode 400–500 sesuai kontrak (termasuk normalisasi `422` bawaan Laravel); `config/cors.php` dari `FRONTEND_URL`, izinkan header `Authorization`. | Adit | 2h | B-03 |

**DoD Fase 1:** `php artisan migrate:fresh --seed` sukses; semua endpoint di tabel §5 api-contract.md merespons sesuai kontrak (sukses + error format) via curl/Postman; checkout race-safe (decrement atomik, stok tak pernah negatif).

---

## Fase 2 — Frontend

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| F-01 | Fondasi: api client + types + Lenis | `lib/api.ts` (fetch wrapper, base `NEXT_PUBLIC_API_URL`, fungsi per endpoint, error handling format kontrak), `lib/types.ts` (mirror response), init `lenis` di `layout.tsx`, `.env.local.example`. | Kirana | 3h | S-03 |
| F-02 | CartContext + localStorage | Context + reducer, persist key `minishop_cart`, cap qty oleh `stock`, kalkulasi subtotal/total. | Kirana | 3h | S-03 |
| F-03 | AuthContext + halaman login admin | Token di `localStorage` key `minishop_token`, `POST /auth/login`, guard halaman admin (redirect ke login jika tanpa token). | Kirana | 3h | F-01 |
| F-04 | Katalog (home) | List produk + search + filter kategori (dropdown dari `/products/categories`) + pagination + ProductCard, responsive. | Kirana | 4h | F-01 |
| F-05 | Detail produk | `product/[id]` + tombol add-to-cart (disable saat qty ≥ stok), handle 404. | Kirana | 2h | F-01, F-02 |
| F-06 | Cart page + checkout | Update qty (cap stok), remove item, total otomatis, tombol checkout → `POST /orders` → clear cart → redirect `checkout/success?orderId=`; tampilkan item bermasalah saat `409` + refresh stok. | Kirana | 4h | F-02 |
| F-07 | Halaman sukses order | `checkout/success` menampilkan ringkasan order dari response checkout. | Kirana | 1h | F-06 |
| F-08 | Admin: CRUD produk | `admin/products`: list + form tambah/edit (semua field) + hapus (konfirmasi), kirim Bearer token, handle 401/403/422. | Kirana | 4h | F-03 |
| F-09 | Admin: list & detail order | `admin/orders`: tabel order (total, itemCount, tanggal) + detail items. | Kirana | 2h | F-03 |

**DoD Fase 2:** Semua halaman render dengan data mock/stub dari `lib/api.ts`; navigasi lengkap; cart persist setelah refresh; build `next build` sukses.

> F-01 s.d. F-09 bisa mulai **sebelum** backend selesai dengan mock response sesuai api-contract.md — integrasi riil di Fase 3.

---

## Fase 3 — Integrasi

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| I-01 | Sambungkan katalog & detail ke API riil | Ganti mock dengan `http://localhost:8000/api`, verifikasi search/filter/pagination end-to-end. | Kirana | 2h | F-04, F-05, B-04 |
| I-02 | Sambungkan auth & admin ke API riil | Login riil, CRUD produk + orders admin end-to-end, verifikasi 401/403 handling. | Kirana | 2h | F-08, F-09, B-05, B-07 |
| I-03 | Sambungkan checkout end-to-end | Checkout riil: stok berkurang di DB, halaman sukses menampilkan data order, skenario `409` menampilkan item bermasalah. | Kirana | 2h | F-06, F-07, B-06 |

**DoD Fase 3:** Flow lengkap jalan lokal: browse → cart → checkout (stok berkurang) → sukses; admin login → CRUD produk → lihat order. Tanpa mock tersisa.

---

## Fase 4 — QA

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| Q-01 | Test API (backend feature test) | Feature test per endpoint: happy path + error (401/403/404/422/409), termasuk checkout stok tidak cukup & qty invalid. | Ratna | 4h | I-01–I-03 |
| Q-02 | UAT flow end-to-end manual | Checklist sesuai functional requirements: katalog, cart (qty > stok ditolak), checkout, admin CRUD, list/detail order; responsive mobile/desktop. | Ratna | 3h | I-01–I-03 |
| Q-03 | Edge case & regression pass | Cart persist refresh, produk dihapus setelah order (snapshot utuh), reset `migrate:fresh --seed`, dua checkout bersamaan (race). Bug fixing oleh Adit/Kirana sesuai temuan. | Ratna (+ Adit/Kirana utk fix) | 4h + 4h buffer fix | Q-01, Q-02 |

**DoD Fase 4:** Semua functional requirements ter-centang; 0 bug blocker/kritis terbuka; hasil Q-03 terdokumentasi.

---

## Fase 5 — Dokumentasi

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| D-01 | README.md | Overview, tech stack + alasan, cara jalan lokal (install, env, `migrate:fresh --seed`, kredensial admin default), tabel endpoint + contoh req/res singkat, known limitations. | Adit | 2h | Q-02 |
| D-02 | AI_USAGE.md | Tools AI yang dipakai + 1–2 contoh prompt krusial (mis. logic decrement stok checkout / kalkulasi cart). | Adit | 1h | Q-02 |

**DoD Fase 5:** Reviewer baru bisa run lokal hanya dari README; AI_USAGE.md memenuhi poin wajib spec.

---

## Fase 6 — Delivery

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| V-01 | Git init + push awal | `git init` di `e:\Pribadi\ATG`, commit terstruktur, remote `https://github.com/IlamHM/minishop.git`, push `main`. Pastikan `.env`, `database.sqlite`, `node_modules`, `vendor` tidak ter-commit. | Bimo | 1h | D-01, D-02 |
| V-02 | Verifikasi repo bersih | Clone ulang di folder lain, ikuti README dari nol → aplikasi jalan. | Ratna | 2h | V-01 |

**DoD Fase 6:** Repo publik bisa di-clone dan dijalankan reviewer tanpa langkah di luar README.

---

## Fase 7 — Deployment (OPTIONAL, nilai plus)

| ID | Task | Deskripsi | Assignee | Estimasi | Depends On |
|---|---|---|---|---|---|
| P-01 | Deploy FE ke Vercel | Env `NEXT_PUBLIC_API_URL` menunjuk backend deploy. | Bimo | 2h | V-01 |
| P-02 | Deploy BE (Railway/Render) | Laravel + SQLite di Railway/Render; update README dengan link demo. | Bimo | 3h | V-01 |

**DoD Fase 7 (jika dikerjakan):** Demo online end-to-end; link tercantum di README. **Dikerjakan hanya jika Fase 0–6 done dan waktu tersisa.**

---

## Ringkasan & Critical Path

| Fase | Jumlah Task | Estimasi Total | Buffer (25–30%) |
|---|---|---|---|
| 0 Setup | 4 | 7h | +2h |
| 1 Backend | 8 | 22h | +6h |
| 2 Frontend | 9 | 26h | +7h |
| 3 Integrasi | 3 | 6h | +2h |
| 4 QA | 3 | 11h (+4h fix) | +3h |
| 5 Dokumentasi | 2 | 3h | +1h |
| 6 Delivery | 2 | 3h | +1h |
| 7 Deploy (opt) | 2 | 5h | — |
| **Total** | **33** | **~83h** | **~105h kerja efektif** |

**Paralelisme utama:**
- S-02 (Adit) ∥ S-03 (Kirana) ∥ S-01 (Nanda)
- **Fase 1 (BE) ∥ Fase 2 (FE)** — FE pakai mock dari api-contract.md; ini menghemat ~3 hari kalender.
- D-01 ∥ D-02.

**Critical path (kalender):**
`S-01 → S-02 → B-01 → B-03 → B-06 → I-03 → Q-03 → D-01 → V-01 → V-02`
(Checkout `B-06` dan integrasi checkout `I-03` adalah item risiko tertinggi — decrement atomik & format error 409 harus persis kontrak.)

## Risk Register

| Risiko | Prob | Impact | Mitigasi |
|---|---|---|---|
| Adaptasi boilerplate (drop Firebase) menyentuh banyak file | Sedang | Sedang | S-03 diberi 3h + verifikasi `grep firebase` kosong sebagai DoD; Kirana mulai lebih awal |
| Race condition checkout salah implementasi | Rendah | Tinggi | Desain sudah lock (conditional decrement); Q-01 wajib test 409 & stok tak negatif |
| Format error Laravel bawaan ≠ kontrak | Sedang | Sedang | B-08 dedicated task; FE hanya konsumsi format `error` tunggal |
| FE selesai sebelum BE → integrasi meleset | Sedang | Sedang | Mock sesuai kontrak sejak F-01; kontrak di-freeze, perubahan kontrak wajib lewat PM |
| Waktu sempit | Sedang | Tinggi | Prioritas pemotongan: logout endpoint, lalu Fase 7 (deploy). README + seeder + flow inti TIDAK boleh dipotong |
| `database.sqlite` / `.env` ikut ter-commit | Rendah | Sedang | `.gitignore` sejak S-01; V-01 verifikasi eksplisit |

## Status Tracking

- S-01: **done** (2026-12-09, `.gitignore` root dibuat; git init ditunda ke fase Delivery)
- S-02: **done** (2026-12-09, Laravel 12.76.0, sqlite + .env terkonfigurasi, `php artisan serve` OK HTTP 200). Catatan: `PHP_CLI_SERVER_WORKERS` dihapus dari `.env` — tidak didukung PHP Windows (server hang).
- Task lain: **todo**.

### Catatan setup (2026-12-09, follow-up S-02)
- `PHP_CLI_SERVER_WORKERS` dihapus dari `.env` **dan** `.env.example` (PHP Windows tidak mendukung worker mode → server hang).
- Scaffold dirapikan untuk API-only: `routes/web.php`, welcome view, `resources/`, `vite.config.js`, `package.json` dihapus; `bootstrap/app.php` tidak lagi load web routes.
- Driver lokal diset ringan: `SESSION_DRIVER=file`, `CACHE_STORE=file`, `QUEUE_CONNECTION=sync` (di `.env` + `.env.example`).
- **B-01 done** (2026-12-09): migration `users`/`products`/`orders`/`order_items` ditemukan sudah sesuai DDL lock (raw SQL, CHECK constraints, `idx_products_*`, FK CASCADE/SET NULL) — `migrate:fresh` + rollback sukses. Migration bawaan Laravel (cache/jobs) tidak ada. Model `User` ditulis ulang agar match schema (`password_hash`, tanpa `updated_at`); `UserFactory` bawaan dihapus. Migration default Laravel `create_users_table` (dengan name/remember_token) tidak pernah ada di branch ini.
