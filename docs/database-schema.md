# MiniShop — Database Schema (SQLite)

File DB: `backend/database/database.sqlite` (Laravel default, `DB_CONNECTION=sqlite`, `DB_DATABASE` absolute path).
Pragma: Laravel SQLite driver sudah mengaktifkan foreign keys secara default (`foreign_key_constraints`). Pastikan file `database/database.sqlite` dibuat kosong sebelum `php artisan migrate`.

> Catatan: DDL di bawah adalah representasi SQL dari Laravel migrations (Schema builder). Implementasi sebenarnya adalah file PHP di `database/migrations/`, tetapi schema yang dihasilkan persis seperti ini. Timestamps Laravel (`created_at`/`updated_at`) bertipe TIMESTAMP nullable — equivalent secara fungsi.

---

## 1. ERD

```mermaid
erDiagram
    USERS {
        integer id PK
        text email UK
        text password_hash
        text role
        text created_at
    }
    PRODUCTS {
        integer id PK
        text name
        text description
        integer price
        text category
        text image_url
        integer stock
        text created_at
        text updated_at
    }
    ORDERS {
        integer id PK
        integer total_amount
        text status
        text created_at
    }
    ORDER_ITEMS {
        integer id PK
        integer order_id FK
        integer product_id FK
        text product_name
        integer unit_price
        integer qty
        integer subtotal
    }
    ORDERS ||--|{ ORDER_ITEMS : "berisi"
    PRODUCTS ||--o{ ORDER_ITEMS : "direferensikan (snapshot)"
```

Catatan desain: `order_items` menyimpan **snapshot** `product_name` dan `unit_price` agar riwayat order tetap benar meski produk di-edit/dihapus. FK `product_id` tetap ada untuk traceability (`ON DELETE SET NULL` tidak dipakai — gunakan `ON DELETE RESTRICT`? Lihat keputusan di §2.4: hard delete produk diperbolehkan, maka `product_id` di order_items dibuat **nullable FK dengan ON DELETE SET NULL**, snapshot tetap utuh).

## 2. DDL (schema yang dihasilkan Laravel migrations)

### 2.1 `users` — migration bawaan Laravel + `add_role_to_users_table`
```sql
CREATE TABLE users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL DEFAULT 'admin' CHECK (role IN ('admin')),
    created_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
```
Index: `UNIQUE` pada `email` sudah otomatis membuat index.

### 2.2 `create_products_table`
```sql
CREATE TABLE products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    price       INTEGER NOT NULL CHECK (price >= 0),       -- Rupiah, integer
    category    TEXT    NOT NULL,
    image_url   TEXT    NOT NULL DEFAULT '',
    stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX idx_products_name     ON products (name COLLATE NOCASE);
CREATE INDEX idx_products_category ON products (category);
```
`CHECK (stock >= 0)` adalah garis pertahanan terakhir agar stok tidak pernah negatif.

### 2.3 `create_orders_table`
```sql
CREATE TABLE orders (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
    status       TEXT    NOT NULL DEFAULT 'completed' CHECK (status IN ('completed')),
    created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
```
Status hanya `completed` karena tidak ada payment gateway; order langsung selesai saat dibuat. Kolom disiapkan agar mudah diperluas nanti (mis. `cancelled`).

### 2.4 `create_order_items_table`
```sql
CREATE TABLE order_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id     INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id   INTEGER REFERENCES products (id) ON DELETE SET NULL,
    product_name TEXT    NOT NULL,
    unit_price   INTEGER NOT NULL CHECK (unit_price >= 0),
    qty          INTEGER NOT NULL CHECK (qty > 0),
    subtotal     INTEGER NOT NULL CHECK (subtotal >= 0)
);

CREATE INDEX idx_order_items_order_id   ON order_items (order_id);
CREATE INDEX idx_order_items_product_id ON order_items (product_id);
```

## 3. Strategi Migration

- Laravel Schema builder, satu file migration per tabel di `database/migrations/` (urutan via prefix timestamp).
- Users: pakai migration bawaan Laravel `create_users_table` + satu migration tambahan `add_role_to_users_table` (kolom `role` string default `'admin'`).
- Jalankan: `php artisan migrate` — otomatis ter-track di tabel `migrations`. Rollback tersedia (`migrate:rollback`) karena tiap migration punya `down()`.
- Reset lokal mudah: `php artisan migrate:fresh --seed` (didokumentasikan di README).

## 4. Strategi Seeder

- `database/seeders/DatabaseSeeder.php` memanggil `UserSeeder` dan `ProductSeeder`. Keduanya **idempotent** (cek `User::count() === 0` / `Product::count() === 0` sebelum insert).
- **Admin user** (`UserSeeder`): email & password dari env `ADMIN_EMAIL` / `ADMIN_PASSWORD` (default dev: `admin@minishop.local` / `admin123`, ditulis di `.env.example`). Password via `Hash::make()` (bcrypt).
- **Produk** (`ProductSeeder`): 8 produk dummy mencakup ≥ 3 kategori agar filter bermakna:

| # | name | price | category | stock |
|---|---|---|---|---|
| 1 | Kopi Arabika Gayo 200g | 95000 | Minuman | 20 |
| 2 | Teh Melati Celup isi 25 | 25000 | Minuman | 50 |
| 3 | Cokelat Batang 70% | 42000 | Makanan | 35 |
| 4 | Keripik Singkong Balado | 18000 | Makanan | 60 |
| 5 | Totebag Kanvas Polos | 25000 | Aksesoris | 15 |
| 6 | Topi Baseball Hitam | 75000 | Aksesoris | 12 |
| 7 | Madu Hutan 250ml | 88000 | Makanan | 25 |
| 8 | Tumbler Stainless 500ml | 120000 | Aksesoris | 8 |

- `image_url` memakai `https://picsum.photos/seed/<slug>/600/400` (dummy image sesuai spec).
- Produk #8 sengaja stok rendah (8) agar edge case stok mudah didemo.

## 5. Query Kritis Checkout (referensi)

Di `CheckoutService`, dalam `DB::transaction(...)` per item:

```php
// Conditional update atomik:
$affected = Product::where('id', $id)->where('stock', '>=', $qty)->decrement('stock', $qty);
// $affected === 0  →  stok tidak cukup → throw → rollback seluruh order
// menghasilkan: UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ? AND stock >= ?

// Lalu insert order + order_items via Eloquent (snapshot product_name & unit_price).
```

Total dihitung di service dari `unit_price * qty` berdasarkan harga **di DB saat transaksi** (bukan harga dari client) untuk mencegah manipulasi harga.
