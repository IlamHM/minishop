# Deployment Guide — MiniShop

Panduan deploy MiniShop ke production: **Frontend → Vercel**, **Backend → Railway**, **Database → Neon PostgreSQL**.

> **Prinsip:** urutan deploy penting karena FE butuh URL BE, dan BE butuh URL FE (CORS).
> Semua env var di-set lewat dashboard masing-masing platform — **jangan pernah commit nilai asli ke repo**.

---

## Arsitektur Target

```
Browser → Vercel (Next.js FE) → Railway (Laravel API) → Neon (PostgreSQL)
```

- FE memanggil API lewat `NEXT_PUBLIC_API_URL`.
- BE mengizinkan origin FE lewat `FRONTEND_URL` (dibaca `config/cors.php`).

---

## Langkah 0 — Persiapan

- Repo GitHub: `IlamHM/minishop` (branch `main`), monorepo `frontend/` + `backend/`.
- Akun aktif di: [Neon](https://neon.tech), [Railway](https://railway.app), [Vercel](https://vercel.com).
- Generate `APP_KEY` lokal (jangan commit):
  ```powershell
  cd backend
  php artisan key:generate --show
  ```
  Simpan outputnya (`base64:...`) untuk dipakai di Railway.

---

## Langkah 1 — Neon (Database)

1. Buat project baru di Neon (region terdekat dengan Railway, mis. `aws-ap-southeast-1`).
2. Buat database, mis. `minishop`.
3. Salin **connection string** (pilih yang *pooled* jika tersedia), format:
   ```
   postgresql://<user>:<password>@<host>.neon.tech/<db>?sslmode=require
   ```
4. Catat komponennya — akan dipakai sebagai env var `DB_*` di Railway:
   - `DB_HOST` = `<host>.neon.tech`
   - `DB_PORT` = `5432`
   - `DB_DATABASE` = `<db>`
   - `DB_USERNAME` = `<user>`
   - `DB_PASSWORD` = `<password>`

> Migration dijalankan otomatis oleh Railway saat startup (`php artisan migrate --force` di `backend/nixpacks.toml`).

---

## Langkah 2 — Railway (Backend)

1. **New Project → Deploy from GitHub repo** → pilih `IlamHM/minishop`.
2. Di **Settings → Source**, set **Root Directory** = `backend`.
3. Railway otomatis mendeteksi `backend/nixpacks.toml` (PHP 8.3, composer install no-dev, config/route/view cache, start `migrate --force && artisan serve`).
4. Set env vars di **Variables**:

   | Key | Value |
   |---|---|
   | `APP_NAME` | `MiniShop` |
   | `APP_ENV` | `production` |
   | `APP_DEBUG` | `false` |
   | `APP_KEY` | `base64:...` (dari Langkah 0) |
   | `APP_URL` | `https://<service>.up.railway.app` (setelah domain muncul) |
   | `DB_CONNECTION` | `pgsql` |
   | `DB_HOST` / `DB_PORT` / `DB_DATABASE` / `DB_USERNAME` / `DB_PASSWORD` | dari Neon (Langkah 1) |
   | `DB_SSLMODE` | `require` |
   | `FRONTEND_URL` | sementara kosong/`http://localhost:3000`, **diupdate di Langkah 4** |
   | `LOG_CHANNEL` | `stderr` |
   | `SESSION_DRIVER` | `file` |
   | `CACHE_STORE` | `file` |
   | `QUEUE_CONNECTION` | `sync` |

5. Deploy → tunggu build hijau.
6. Di **Settings → Networking → Generate Domain** untuk mendapat URL publik, mis. `https://minishop-be.up.railway.app`.
7. **Smoke test BE:** `curl https://<url-railway>/api/products` → harus balas JSON (bukan error 500).

---

## Langkah 3 — Vercel (Frontend)

1. **Add New → Project** → import `IlamHM/minishop`.
2. Set **Root Directory** = `frontend`.
3. Framework auto-detect `Next.js` (`frontend/vercel.json` hanya mem-pin `framework`, `buildCommand`, `installCommand`; tidak bentrok dengan `next.config.ts` yang kosong).
4. Set env vars di **Environment Variables** (Production):

   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_API_URL` | `https://<url-railway>/api` (dari Langkah 2) |
   | `NEXT_PUBLIC_USE_MOCK` | `false` |

   > `NEXT_PUBLIC_USE_MOCK` wajib `false` — default kode FE adalah mock jika var ini tidak diset.

5. Deploy → dapat URL, mis. `https://minishop.vercel.app`.

---

## Langkah 4 — Update CORS di Railway

1. Kembali ke Railway → **Variables** → set:
   ```
   FRONTEND_URL=https://minishop.vercel.app
   ```
   (tanpa trailing slash).
2. Railway auto-redeploy. CORS sekarang mengizinkan origin FE production (`config/cors.php` membaca `FRONTEND_URL`).

---

## Langkah 5 — Verifikasi End-to-End

1. Buka URL Vercel di browser.
2. Register/login → harus berhasil (request ke Railway, bukan mock).
3. Browse produk, tambah ke cart, checkout → order tercatat.
4. Cek di Neon (SQL Editor): `SELECT COUNT(*) FROM orders;` → bertambah.
5. Cek Railway logs: tidak ada error CORS / 500.

### Jika gagal

| Gejala | Penyebab umum |
|---|---|
| Error CORS di browser | `FRONTEND_URL` di Railway belum/tidak sama persis dengan domain Vercel (cek trailing slash, http vs https) |
| FE menampilkan data mock | `NEXT_PUBLIC_USE_MOCK` belum `false`, atau `NEXT_PUBLIC_API_URL` salah → redeploy Vercel |
| 500 di `/api/*` | Cek Railway logs; umumnya `APP_KEY` kosong atau `DB_*` salah |
| Migration gagal saat start | `DB_SSLMODE` bukan `require`, atau connection string Neon salah |

---

## Catatan

- **Tidak ada secret di repo.** Semua kredensial hanya di dashboard platform masing-masing.
- `APP_DEBUG=false` wajib di production.
- Rollback: Vercel dan Railway sama-sama menyimpan histori deployment → gunakan tombol **Rollback/Redeploy** ke deployment sebelumnya di dashboard. Neon: gunakan fitur branching/point-in-time restore jika perlu.
