# AI Usage — Dokumentasi Penggunaan AI

Dokumen ini menjelaskan bagaimana AI dipakai selama pengerjaan study case ini, sesuai requirement docs/PRD.md §5.

## Tools AI yang Dipakai

- **GitHub Copilot (agent mode) di VS Code** — asisten utama untuk menulis kode, refactor, dan debugging langsung di editor.
- **Agen AI spesialis via Copilot** — pekerjaan dibagi ke beberapa "peran" AI sesuai domainnya:
  - **Adit** (Backend Developer) — API, logika checkout, test backend.
  - **Kirana** (Frontend Developer) — UI, state cart, halaman checkout.
  - **Bimo** (DevOps Engineer) — pipeline CI/CD dan smoke test environment.
  - **Badrul** (QA Engineer) — test case, edge case, dan skenario gagal.
- **Copilot inline completion** — autocomplete cepat untuk boilerplate (DTO, mapping, styling).

## Contoh Prompt

### 1. Checkout atomik & pengurangan stok race-safe — Backend (Adit)

> Cuy Adit, tolong bikinin endpoint POST /api/checkout ya. Jadi user kirim daftar item {productId, qty} terus backend musti validasi stoknya dulu. Yang penting: pengurangan stoknya harus atomik, jangan sampe ada race condition kalau 2 request checkout barengan buat produk yang sama. Pakai UPDATE dengan kondisi `stock >= qty` langsung di query-nya, jangan baca dulu baru update. Kalau ada satu item aja yang stoknya kurang, rollback semua, return 409 dengan info produk mana yang gagal. Sekalian bikinin test-nya juga, termasuk skenario stok pas-pasan sama concurrent checkout.

**Kenapa krusial:** ini inti bisnis project — kalau pengurangan stok tidak atomik, dua checkout bersamaan bisa bikin stok jadi negatif (oversold). Prompt ini menekankan `UPDATE ... WHERE stock >= qty` sebagai satu statement atomik, dan hasilnya checkout tercatat atomic dengan test race condition yang hijau.

### 2. Logic cart: kalkulasi total & cap qty oleh stok — Frontend (Kirana)

> Kirana, coba benerin logic cart di frontend. Requirementnya: cart disimpen di localStorage biar ga ilang pas refresh, terus qty item itu gaboleh ngelebihin stok produknya — jadi kalau user pencet tambah terus-terusan, cap aja di angka stoknya. Kalkulasi subtotal per item sama grand total juga tolong dipastikan bener ya, termasuk kalau item di-remove atau qty diubah. Oh iya, kalau produk di cart udah ga ada di katalog (misal dihapus dari backend), handle gracefully aja, jangan sampe halaman error.

**Kenapa krusial:** cart adalah sumber kebenaran sisi klien sebelum checkout — kalau cap qty dan kalkulasi total salah, user bisa checkout melebihi stok atau lihat total yang keliru. Hasilnya cart persist di localStorage, qty selalu di-cap oleh stok, dan total selalu konsisten dengan isi cart.

### 3. Smoke test environment di CI — DevOps (Bimo)

> Bimo, tolong setup pipeline CI ya buat project ini. Tiap push musti jalanin build backend + frontend, terus run semua test. Abis itu tambahin step smoke test: nyalain backend beneran, terus hit endpoint health-nya sama coba satu flow dasar (list produk + checkout) buat mastiin app-nya beneran jalan, bukan cuma lolos compile. Kalau ada step yang gagal, pipeline-nya fail jelas kasih tau di mana. Usahain ga usah service eksternal yang ribet, yang penting reproducible di runner.

**Kenapa krusial:** smoke test menangkap masalah yang tidak ketahuan dari unit test saja (misal konfigurasi env salah, app gagal start). Hasilnya pipeline CI menjalankan build → test → smoke test end-to-end, dan gagal dengan pesan yang jelas kalau ada yang rusak.
