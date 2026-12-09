# MiniShop — API Contract

Base URL: `http://localhost:8000/api` (dev, `php artisan serve`). Semua request/response `application/json; charset=utf-8`.

## Konvensi

**Response sukses** — payload langsung (objek/array), tanpa wrapper.

**Response error** (semua endpoint):
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "qty tidak boleh melebihi stok",
    "details": { "qty": ["must be at least 1"] }
  }
}
```

| HTTP | code | Kapan |
|---|---|---|
| 400 | `BAD_REQUEST` | Body JSON tidak valid |
| 401 | `UNAUTHORIZED` | Token tidak ada/invalid/kadaluarsa |
| 403 | `FORBIDDEN` | Bukan role admin |
| 404 | `NOT_FOUND` | Resource tidak ditemukan |
| 409 | `INSUFFICIENT_STOCK` | Stok tidak cukup saat checkout |
| 422 | `VALIDATION_ERROR` | Field validasi gagal |
| 500 | `INTERNAL_ERROR` | Error tak terduga |

**Auth**: endpoint bertanda 🔒 wajib header `Authorization: Bearer <token>` (Laravel Sanctum personal access token) milik user dengan role `admin`.

> Catatan Laravel: validasi gagal bawaan mengembalikan `422` dengan body `{"message": ..., "errors": {...}}`. Controller akan menormalisasi ke format `error` di atas agar FE hanya pegang satu bentuk error.

---

## 1. Auth

### POST /auth/login
Login admin. (Register tidak disediakan — admin di-seed.)

Request:
```json
{ "email": "admin@minishop.local", "password": "admin123" }
```

Response `200`:
```json
{
  "token": "1|abc123...",
  "user": { "id": 1, "email": "admin@minishop.local", "role": "admin" }
}
```

Error: `401 UNAUTHORIZED` (kredensial salah — pesan generik, jangan bocorkan email ada/tidak), `422` (field kosong/format email salah).

### POST /auth/logout 🔒 (opsional, nice-to-have)
Mencabut token aktif. Response `204`. Boleh ditunda jika waktu sempit.

---

## 2. Products — Publik

### GET /products
List produk dengan search, filter kategori, pagination.

Query params (semua opsional):
| Param | Tipe | Default | Keterangan |
|---|---|---|---|
| `search` | string | — | case-insensitive, match `name` (LIKE %..%) |
| `category` | string | — | exact match kategori |
| `page` | int | 1 | ≥ 1 |
| `limit` | int | 12 | 1–50 |

Response `200`:
```json
{
  "data": [
    {
      "id": 1,
      "name": "Kopi Arabika Gayo 200g",
      "description": "Biji kopi arabika premium...",
      "price": 95000,
      "category": "Minuman",
      "imageUrl": "https://picsum.photos/seed/kopi/600/400",
      "stock": 20,
      "createdAt": "2026-12-09T10:00:00+07:00"
    }
  ],
  "pagination": { "page": 1, "limit": 12, "total": 8, "totalPages": 1 }
}
```

Catatan: `price` dalam satuan Rupiah (integer, tanpa sen).

### GET /products/categories
Daftar kategori unik (untuk dropdown filter FE).

Response `200`:
```json
{ "data": ["Minuman", "Makanan", "Aksesoris"] }
```

### GET /products/:id
Detail produk.

Response `200`: objek produk (format sama seperti item di list).
Error: `404 NOT_FOUND` jika id tidak ada.

---

## 3. Products — Admin 🔒

Semua endpoint di bawah ini wajib auth admin.

### POST /admin/products 🔒
Request:
```json
{
  "name": "Teh Melati Celup",
  "description": "Teh melati isi 25 kantong",
  "price": 25000,
  "category": "Minuman",
  "imageUrl": "https://picsum.photos/seed/teh/600/400",
  "stock": 50
}
```
Validasi: `name` required (max 200), `price` ≥ 0 integer, `stock` ≥ 0 integer, `category` required (max 100), `imageUrl` URL valid (opsional — FE fallback placeholder), `description` opsional (max 2000).

Response `201`: objek produk yang dibuat.
Error: `401`, `403`, `422`.

### PUT /admin/products/:id 🔒
Full update (semua field wajib dikirim, sama seperti POST).

Response `200`: objek produk ter-update.
Error: `401`, `403`, `404`, `422`.

### DELETE /admin/products/:id 🔒
Hard delete. Produk yang sudah tercatat di `order_items` tidak terpengaruh karena order item menyimpan snapshot `product_name` dan `unit_price` (lihat database-schema.md).

Response `204` (no body).
Error: `401`, `403`, `404`.

---

## 4. Orders

### POST /orders (checkout, publik)
Request:
```json
{
  "items": [
    { "productId": 1, "qty": 2 },
    { "productId": 4, "qty": 1 }
  ]
}
```
Validasi: `items` non-empty (max 50 item), tiap `qty` integer ≥ 1.

Perilaku server (satu transaksi DB):
1. Kunci produk per item, validasi qty ≤ stok.
2. Kurangi stok via conditional update atomik (`stock >= qty`).
3. Buat order + order_items dengan snapshot harga.
4. Commit; jika ada item gagal → rollback total.

Response `201`:
```json
{
  "id": 12,
  "totalAmount": 215000,
  "status": "completed",
  "createdAt": "2026-12-09T16:30:00+07:00",
  "items": [
    { "productId": 1, "productName": "Kopi Arabika Gayo 200g", "unitPrice": 95000, "qty": 2, "subtotal": 190000 },
    { "productId": 4, "productName": "Totebag Kanvas", "unitPrice": 25000, "qty": 1, "subtotal": 25000 }
  ]
}
```

Error:
- `422` — `items` kosong, `qty` < 1, `productId` tidak valid.
- `409 INSUFFICIENT_STOCK`:
```json
{
  "error": {
    "code": "INSUFFICIENT_STOCK",
    "message": "Stok tidak mencukupi untuk beberapa produk",
    "details": {
      "items": [
        { "productId": 1, "productName": "Kopi Arabika Gayo 200g", "requestedQty": 2, "availableStock": 1 }
      ]
    }
  }
}
```
- `404` — salah satu `productId` tidak ada di DB.

### GET /admin/orders 🔒
List semua order, urut terbaru dulu.

Query params: `page` (default 1), `limit` (default 20, max 100).

Response `200`:
```json
{
  "data": [
    { "id": 12, "totalAmount": 215000, "status": "completed", "itemCount": 2, "createdAt": "2026-12-09T16:30:00+07:00" }
  ],
  "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```

### GET /admin/orders/:id 🔒
Detail order termasuk items (format sama seperti response checkout `201`).

Response `200` / Error: `401`, `403`, `404`.

---

## 5. Ringkasan Endpoint

| Method | Path | Auth | Deskripsi |
|---|---|---|---|
| POST | /api/auth/login | — | Login admin → Sanctum token |
| POST | /api/auth/logout | 🔒 admin | (Opsional) revoke token |
| GET | /api/products | — | List + search + filter + pagination |
| GET | /api/products/categories | — | Daftar kategori |
| GET | /api/products/:id | — | Detail produk |
| POST | /api/admin/products | 🔒 admin | Tambah produk |
| PUT | /api/admin/products/:id | 🔒 admin | Edit produk |
| DELETE | /api/admin/products/:id | 🔒 admin | Hapus produk |
| POST | /api/orders | — | Checkout |
| GET | /api/admin/orders | 🔒 admin | List order |
| GET | /api/admin/orders/:id | 🔒 admin | Detail order |

## 6. Catatan untuk FE

- `lib/api.ts` harus menyediakan fungsi per endpoint di atas, dengan tipe TypeScript yang mirror struktur response.
- FE cart mengirim checkout apa adanya; jika terima `409`, tampilkan item bermasalah dan refresh data produk terkait untuk sinkron stok.
- Token admin disimpan di `localStorage` key `minishop_token`; logout = hapus key.
