# MiniShop — Arsitektur Teknis

Dokumen desain arsitektur untuk study case "MiniShop" — Product Catalog & Cart.
Sumber requirement: `../study-case-technical-test.md` (sudah final: Backend Laravel — REST API, Database SQLite).

---

## 1. Gambaran Arsitektur (C4 Level 1–2)

```mermaid
flowchart TB
    subgraph Client["Browser (User)"]
        FE["frontend/<br/>Next.js (App Router)<br/>UI + Cart state (client)"]
    end

    subgraph Server["Backend Service"]
        API["backend/<br/>Laravel (PHP) REST API"]
        DB[("SQLite<br/>database.sqlite")]
    end

    User([Customer]) --> FE
    Admin([Admin]) --> FE
    FE -- "REST /api/* (JSON)" --> API
    API --> DB
```

```mermaid
flowchart LR
    subgraph FE2["frontend/ layers"]
        Pages["app/ (pages & routes)"]
        Comp["components/"]
        Ctx["context/ CartContext, AuthContext"]
        Lib["lib/ api client, types"]
    end
    subgraph BE2["backend/ layers (Laravel)"]
        Route["routes/api.php"]
        Ctrl["app/Http/Controllers/Api/"]
        Svc["app/Services/ (business logic)"]
        Model["app/Models/ (Eloquent)"]
        MW["Sanctum middleware + admin check"]
    end
    Pages --> Comp --> Ctx --> Lib
    Route --> MW --> Ctrl --> Svc --> Model
```

## 2. Keputusan Framework Backend: Laravel + PHP (FINAL — lock user)

**Framework: Laravel 11/12 + PHP** (bukan Go/Goravel). Keputusan final dari user: "fast develop pakai PHP". Requirement study case memang menulis "Backend Laravel — REST API", jadi ini path paling lurus.

Justifikasi:
- **Speed development maksimal**: Artisan generator (controller, model, migration, seeder), Eloquent ORM, validasi bawaan — CRUD + auth tercepat di antara semua opsi.
- **Auth**: **Laravel Sanctum** (token-based / personal access token). Cocok untuk FE Next.js terpisah — FE kirim `Authorization: Bearer <token>`. Tidak perlu mode SPA-cookie Sanctum (lebih ribet); mode token sederhana sudah cukup untuk scope ini.
- **SQLite**: `DB_CONNECTION=sqlite`, file di `database/database.sqlite`. Migration + seeder via Eloquent/Schema builder bawaan (`php artisan migrate --seed`).
- **Trade-off eksplisit**: butuh PHP runtime + Composer di mesin reviewer (vs Go single binary). Diterima karena requirement asli memang Laravel, dan setup lokal Laravel + SQLite adalah jalur paling standar (`php artisan serve`).

Stack backend final:
| Komponen | Pilihan |
|---|---|
| Framework | Laravel 11/12 (PHP 8.2+) |
| DB | SQLite (`database/database.sqlite`) |
| Migration | Laravel Schema builder (`database/migrations/`) |
| Seeder | Laravel seeders (`database/seeders/`), dipanggil `DatabaseSeeder` |
| Auth | Laravel Sanctum (personal access token) |
| Password hash | `Hash::make()` (bcrypt) |
| Validation | Form Request / `$request->validate()` |

## 3. Keputusan Auth

**Pendekatan: Laravel Sanctum token, login-only (tanpa register publik).**

- Satu akun **admin di-seed** via `UserSeeder` (email/password dari env `ADMIN_EMAIL`, `ADMIN_PASSWORD`; default dev `admin@minishop.local` / `admin123`). Password via `Hash::make()`.
- **Register publik: TIDAK dibuat.** Spec hanya butuh auth untuk admin CRUD produk & list order; checkout tidak butuh akun. Keputusan final, bukan open question.
- Flow: `POST /api/auth/login` → validasi kredensial → `$user->createToken('admin')->plainTextToken` (tanpa expiry eksplisit; token bisa di-revoke) → FE simpan di `localStorage`, kirim header `Authorization: Bearer <token>`.
- Middleware: route group admin dilindungi `auth:sanctum` + middleware custom `EnsureUserIsAdmin` (cek `role === 'admin'` pada kolom `users.role`).
- Logout (opsional, murah): `POST /api/auth/logout` menghapus token aktif — **nice-to-have**, bisa ditunda jika waktu sempit.

## 4. Struktur Folder

### `backend/` (struktur standar Laravel, API-only)
```
backend/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/
│   │   │   ├── AuthController.php          # login (+logout opsional)
│   │   │   ├── ProductController.php       # publik: index (search/filter), show, categories
│   │   │   ├── Admin/ProductController.php # 🔒 store, update, destroy
│   │   │   ├── OrderController.php         # publik: store (checkout)
│   │   │   └── Admin/OrderController.php   # 🔒 index, show
│   │   ├── Middleware/
│   │   │   └── EnsureUserIsAdmin.php
│   │   └── Requests/
│   │       ├── LoginRequest.php
│   │       ├── StoreProductRequest.php     # dipakai juga update
│   │       └── CheckoutRequest.php
│   ├── Models/
│   │   ├── User.php                        # + kolom role
│   │   ├── Product.php
│   │   ├── Order.php                       # hasMany OrderItem
│   │   └── OrderItem.php                   # belongsTo Order, snapshot product
│   └── Services/
│       └── CheckoutService.php             # transaksi + decrement stok atomik
├── database/
│   ├── migrations/
│   │   ├── xxxx_create_users_table.php     # bawaan + tambah kolom role
│   │   ├── xxxx_create_products_table.php
│   │   ├── xxxx_create_orders_table.php
│   │   └── xxxx_create_order_items_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── UserSeeder.php                  # admin (idempotent)
│       └── ProductSeeder.php               # 8 produk dummy (idempotent)
├── routes/
│   └── api.php                             # semua route /api/*
├── config/                                 # cors.php, sanctum.php
├── .env.example                            # DB_CONNECTION=sqlite, FRONTEND_URL, ADMIN_*
└── composer.json
```

**Layer pattern**: Controller → Service (khusus logic non-trivial seperti checkout) → Eloquent Model. Controller tipis: Form Request validasi, delegasi ke service/model, return JSON resource. Hexagonal **nice-to-have, ditunda**.

### `frontend/`
```
frontend/                       # fork/adaptasi dari moyen-boilerplate
├── app/                        # Next.js App Router
│   ├── page.tsx                # katalog produk (list + search + filter)
│   ├── product/[id]/page.tsx   # detail produk
│   ├── cart/page.tsx           # halaman cart
│   ├── checkout/success/page.tsx   # konfirmasi order (?orderId=)
│   ├── admin/
│   │   ├── login/page.tsx
│   │   ├── products/page.tsx   # list + CRUD
│   │   └── orders/page.tsx     # list order + detail
│   └── layout.tsx              # Lenis smooth scroll + CartProvider
├── components/                 # ProductCard, CartDrawer, Navbar, dsb.
├── context/
│   ├── CartContext.tsx         # cart state + localStorage persist
│   └── AuthContext.tsx         # token admin
├── lib/
│   ├── api.ts                  # fetch wrapper ke backend (base URL dari env)
│   └── types.ts                # Product, CartItem, Order (mirror kontrak API)
└── .env.local.example          # NEXT_PUBLIC_API_URL
```

Catatan adaptasi boilerplate:
- **Drop total**: Firebase auth + Firestore (hapus dependency `firebase`, konfigurasi, dan semua pemakaiannya). Diganti `lib/api.ts` REST client.
- **Tambah**: `lenis` untuk smooth scroll (init sekali di `layout.tsx`).
- State cart: React Context + reducer, persist ke `localStorage` key `minishop_cart` (bonus spec).

## 5. Desain Edge Case Stok (wajib)

1. **Add-to-cart / update qty (client)**: qty di-cap oleh `stock` dari data produk; FE disable tombol jika qty ≥ stok. UX saja — bukan kebenaran data.
2. **Checkout (server, authoritative)** di `CheckoutService`, seluruh operasi dalam `DB::transaction(function () { ... })`:
   - Untuk tiap item: conditional update atomik
     `Product::where('id', $id)->where('stock', '>=', $qty)->decrement('stock', $qty)` → cek affected rows; jika `0` → lempar exception → rollback otomatis → response `409` dengan daftar produk yang stoknya tidak cukup.
   - Menangani **race condition** dua checkout bersamaan (SQLite serialize write; `decrement` menghasilkan `UPDATE ... SET stock = stock - n` atomik).
3. **Qty ≤ 0 / qty > stok** di request checkout → `422` (CheckoutRequest validation).
4. Harga & subtotal dihitung dari harga **di DB saat transaksi**, bukan dari client (anti manipulasi harga).
5. Setelah checkout sukses: FE clear cart dan redirect ke halaman sukses.

## 6. CORS & Konfigurasi

- `config/cors.php`: `allowed_origins` dari env `FRONTEND_URL` (default `http://localhost:3000`), path `api/*`, header `Authorization` diizinkan.
- Backend jalan via `php artisan serve` (default port 8000) — kontrak API memakai base `http://localhost:8000/api`.
- Semua endpoint di bawah prefix `/api` (otomatis untuk `routes/api.php`).

## 7. Open Questions

Tidak ada blocker. Catatan konfirmasi minor (sudah saya putuskan, bisa di-override user):

1. **Register publik tidak dibuat** — admin di-seed.
2. **Gambar produk pakai URL eksternal** (sesuai spec "boleh URL/dummy image") — tidak ada upload file.
3. **Checkout tidak menyimpan data customer** — order hanya berisi items + total.
4. **Token Sanctum tanpa expiry** — cukup untuk demo; tambah expiry/revoke adalah nice-to-have.
5. **Logout endpoint** — opsional, bisa ditunda.
