# MiniShop — Product Catalog & Cart
**Product Requirements Document**

- **Versi:** 1.0
- **Tanggal:** 2026-12-09
- **Status:** Approved / In Development

---

## 1. Overview & Tujuan

MiniShop adalah aplikasi katalog produk dan keranjang belanja (cart) sederhana yang dibangun sebagai study case technical test. Tujuannya adalah mendemonstrasikan kemampuan membangun aplikasi full-stack end-to-end: menampilkan katalog produk, mengelola produk oleh admin, mengelola cart, dan melakukan checkout yang membuat record Order serta mengurangi stok.

## 2. Scope

### In Scope
- Katalog produk (list, search, filter kategori, detail produk).
- Admin: CRUD produk, list order & detail order (login admin, tanpa register publik).
- Cart: add, update quantity, remove, kalkulasi total otomatis, validasi stok.
- Checkout: pembuatan record Order, pengurangan stok, halaman konfirmasi order.
- Dokumentasi: README.md, AI_USAGE.md, seeder produk.

### Out of Scope
- Payment gateway (checkout tidak memerlukan pembayaran nyata).
- Register publik / pendaftaran user baru.
- Penyimpanan cart di server (cart boleh di client-side sampai checkout).
- Deployment produksi (opsional / nilai plus).

## 3. Functional Requirements

### 3.1 Product Catalog

| ID | Requirement | Prioritas |
|----|-------------|-----------|
| FR-1 | List produk menampilkan: nama, harga, deskripsi singkat, gambar (boleh URL/dummy image), kategori, stok | Must |
| FR-2 | Search produk berdasarkan nama | Must |
| FR-3 | Filter produk berdasarkan kategori | Must |
| FR-4 | Detail halaman/modal per produk | Must |

### 3.2 Admin — Kelola Produk (CRUD)

| ID | Requirement | Prioritas |
|----|-------------|-----------|
| FR-5 | Admin dapat tambah, edit, hapus produk | Must |
| FR-6 | Admin dapat melihat list Order dan detail | Must |

### 3.3 Cart

| ID | Requirement | Prioritas |
|----|-------------|-----------|
| FR-7 | Add to cart dari list/detail produk | Must |
| FR-8 | Update jumlah (quantity) item di cart | Must |
| FR-9 | Remove item dari cart | Must |
| FR-10 | Kalkulasi total otomatis (harga × qty, subtotal semua item) | Must |
| FR-11 | Validasi: quantity tidak boleh melebihi stok | Must |

### 3.4 Checkout

| ID | Requirement | Prioritas |
|----|-------------|-----------|
| FR-12 | Tombol "Checkout" membuat record Order di database (tanpa payment gateway) | Must |
| FR-13 | Setelah checkout, stok produk berkurang sesuai qty | Must |
| FR-14 | Tampilkan halaman/konfirmasi "Order berhasil" dengan ringkasan order | Must |

### 3.5 Bonus (Opsional)

| ID | Requirement | Prioritas |
|----|-------------|-----------|
| FR-15 | Persist cart di local storage agar tidak hilang saat refresh (skip jika waktu tidak cukup) | Could |

## 4. Technical Requirements

| Aspek | Requirement |
|-------|-------------|
| Frontend | Next.js (React), responsive, dengan Lenis untuk smooth scrolling |
| Backend | Laravel (PHP) — REST API |
| Database | SQLite — sertakan schema/migration dan seeder |
| Auth | Login admin sederhana, tanpa register publik |
| Validasi | Validasi stok & input dasar di backend |
| State management cart | Boleh di client-side (context/state), tidak wajib disimpan di server sampai checkout |

## 5. Non-Functional / Deliverables

### 5.1 Dokumentasi (Wajib, ringkas)
README.md mencakup:
1. Overview singkat aplikasi.
2. Tech stack & alasan singkat pemilihannya.
3. Cara menjalankan project lokal (install, env, seed data produk jika ada).
4. Daftar endpoint API (method + contoh request/response singkat, boleh bentuk tabel).
5. Known limitations (bagian yang belum sempat dikerjakan/kurang optimal karena waktu terbatas).

### 5.2 Penggunaan AI Coding Tools (Wajib Didokumentasikan)
Sertakan file **AI_USAGE.md** yang berisi:
- Tools AI yang dipakai.
- 1–2 contoh prompt yang dipakai untuk bagian yang cukup krusial (misal: logic kalkulasi cart atau kurangi stok saat checkout).

### 5.3 Deliverables
1. Link repository (GitHub/GitLab).
2. README.md.
3. AI_USAGE.md.
4. Seed data minimal 5–10 produk dummy agar catalog tidak kosong saat direview.

### 5.4 Deployment (Nilai Plus, opsional)
- Deploy frontend ke Vercel/Netlify.
- Deploy backend ke Vercel (jika serverless-compatible), Railway, atau Render.
- Jika waktu tidak cukup untuk deploy, tidak masalah — cukup pastikan project bisa dijalankan lokal dengan mudah.

## 6. Referensi Desain Teknis

- [Arsitektur](architecture.md) — `docs/architecture.md`
- [API Contract](api-contract.md) — `docs/api-contract.md`
- [Database Schema](database-schema.md) — `docs/database-schema.md`
