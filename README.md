# MiniShop — Product Catalog & Cart

MiniShop adalah aplikasi katalog produk + keranjang belanja (cart) full-stack. Customer dapat browse/search/filter produk, mengelola cart, dan checkout (membuat Order + mengurangi stok); admin dapat login untuk CRUD produk dan melihat daftar/detail order.

**Live Demo:** [minishop-ol-test.vercel.app](https://minishop-ol-test.vercel.app/) · **API:** [minishop-production-0085c619.up.railway.app](https://minishop-production-0085c619.up.railway.app)

---

## 1. Preview

<table>
  <tr>
    <td><img src="docs/screenshots/landing.png" alt="Landing Page — MiniShop" height="320"></td>
    <td><img src="docs/screenshots/catalog.png" alt="Catalog Page — grid produk, filter kategori, infinite scroll" height="320"></td>
  </tr>
</table>

---

## 2. Tech Stack & Alasan

| Bagian | Pilihan | Alasan singkat |
|---|---|---|
| Backend | **Laravel 12 (API-only)** | Requirement study case; Artisan + Eloquent = CRUD + auth tercepat |
| Database | **SQLite** | Zero-setup, file-based — reviewer cukup `touch` + migrate, tanpa install DB server |
| Auth | **Laravel Sanctum** (personal access token) | Auth admin sederhana via `Authorization: Bearer <token>`; tanpa register publik |
| Frontend | **Next.js 16** (App Router) | React SSR/SSG, routing bawaan, ekosistem standar |
| UI/UX | **Tailwind CSS + Lenis** | Styling cepat + smooth scrolling (sesuai requirement) |
| E2E Test | **Playwright** | Test end-to-end real browser |

## 3. Cara Menjalankan Lokal

### Backend (port 8000)

```powershell
cd backend
composer install
cp .env.example .env
php artisan key:generate
New-Item database/database.sqlite -ItemType File -Force   # atau: touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve --port=8000
```

> **Catatan Windows:** jangan set `PHP_CLI_SERVER_WORKERS` — membuat `php artisan serve` hang. Variabel ini sudah dihapus dari `.env.example`.

### Frontend (port 3000)

```powershell
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Buka `http://localhost:3000`.

### Kredensial Admin

| | |
|---|---|
| Email | `admin@minishop.local` |
| Password | `admin123` |

Kredensial diambil dari env `ADMIN_EMAIL` / `ADMIN_PASSWORD` (default dev seperti di atas) dan di-seed ke database. Login via halaman `/admin/login`.

### Mock Mode (frontend tanpa backend)

Set `NEXT_PUBLIC_USE_MOCK=true` di `.env.local` agar frontend memakai data mock lokal (tanpa perlu backend berjalan) — berguna untuk demo UI cepat. Default `false` (tersambung ke backend `NEXT_PUBLIC_API_URL`).

## 4. Endpoint API

Base URL: `http://localhost:8000/api`. Detail lengkap: [`docs/api-contract.md`](docs/api-contract.md).

| Method | Endpoint | Auth | Deskripsi |
|---|---|---|---|
| POST | `/auth/login` | — | Login admin → Sanctum token |
| GET | `/products` | — | List produk + search + filter kategori + pagination |
| GET | `/products/categories` | — | Daftar kategori unik |
| GET | `/products/:id` | — | Detail produk |
| POST | `/admin/products` | 🔒 admin | Tambah produk |
| PUT | `/admin/products/:id` | 🔒 admin | Edit produk |
| DELETE | `/admin/products/:id` | 🔒 admin | Hapus produk |
| POST | `/orders` | — | Checkout (buat order + kurangi stok atomik) |
| GET | `/admin/orders` | 🔒 admin | List order |
| GET | `/admin/orders/:id` | 🔒 admin | Detail order |

Contoh singkat — login:

```json
POST /api/auth/login
{ "email": "admin@minishop.local", "password": "admin123" }

→ 200 { "token": "1|abc123...", "user": { "id": 1, "email": "admin@minishop.local", "role": "admin" } }
```

Contoh — checkout:

```json
POST /api/orders
{ "items": [ { "productId": 1, "qty": 2 } ] }

→ 201 { "id": 12, "totalAmount": 190000, "status": "completed", "items": [ ... ] }
```

Format error seragam: `{ "error": { "code": "...", "message": "...", "details": { ... } } }` — kode: `400 BAD_REQUEST`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 INSUFFICIENT_STOCK`, `422 VALIDATION_ERROR`.

## 5. Struktur Folder

```
ATG/
├── frontend/    # Next.js 16 App Router — UI katalog, cart, checkout, admin
├── backend/     # Laravel 12 API-only — REST /api/*, SQLite, Sanctum
└── docs/        # PRD, arsitektur, kontrak API, test plan, task breakdown
```

## 6. Testing (E2E Playwright)

```powershell
cd frontend
$env:CI='true'
npx playwright test --workers=1
```

> **Wajib serial (`--workers=1`)**: test melakukan reset DB via `migrate:fresh --seed`; paralel akan kena SQLite lock. Backend & frontend harus berjalan saat test. Lihat [`docs/test-plan.md`](docs/test-plan.md) untuk daftar skenario.

## 7. Known Limitations

- **F-01 (clamping limit)**: query `limit=0` atau non-numerik (mis. `abc`) di-clamp ke `1`, bukan ditolak `422` — by design (permissive clamping).
- **403 non-admin tidak teruji E2E**: hanya ada satu user seeded (admin), tidak ada akun non-admin untuk memicu 403 di test end-to-end.
- **Logout endpoint ditunda**: `POST /api/auth/logout` tidak diimplementasikan (keputusan PM); logout FE = hapus token dari `localStorage`.
- **Halaman checkout/success bergantung sessionStorage**: tidak ada endpoint publik `GET /orders/:id`, jadi ringkasan order disimpan snapshot di sessionStorage. Refresh halaman sukses tanpa sesi menampilkan empty state.
- **Infinite scroll multi-page**: E2E scroll multi-halaman dicatat sebagai future work di `docs/test-plan.md`.

## 8. Dokumentasi Lain

- [`docs/PRD.md`](docs/PRD.md) — requirement & deliverables
- [`docs/architecture.md`](docs/architecture.md) — desain arsitektur
- [`docs/api-contract.md`](docs/api-contract.md) — kontrak API lengkap
- [`docs/test-plan.md`](docs/test-plan.md) — rencana & skenario test
- [`docs/AI_USAGE.md`](docs/AI_USAGE.md) — dokumentasi penggunaan AI coding tools
