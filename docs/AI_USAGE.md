# AI Usage — Dokumentasi Penggunaan AI

Dokumen ini menjelaskan bagaimana AI dipakai selama pengerjaan study case ini, sesuai requirement docs/PRD.md §5.

## Tools AI yang Dipakai

- **GitHub Copilot (agent mode) di VS Code** — asisten utama untuk menulis kode, refactor, dan debugging langsung di editor.
- **Agen AI spesialis via Copilot** — pekerjaan dibagi ke beberapa peran AI sesuai domainnya:
  - Peran **backend developer** — API, logika checkout, dan test backend.
  - Peran **frontend developer** — UI, state cart, dan halaman checkout.
  - Peran **DevOps engineer** — pipeline CI/CD dan smoke test environment.
  - Peran **QA engineer** — test case, edge case, dan skenario gagal.
- **Copilot inline completion** — autocomplete cepat untuk boilerplate (DTO, mapping, styling).

## Contoh Prompt

### 1. Checkout atomik dan pengurangan stok race-safe — Backend

> Tolong buatkan endpoint POST /api/checkout. Request-nya berisi daftar item berupa {productId, qty}, dan backend harus memvalidasi stok terlebih dahulu. Bagian yang paling penting: pengurangan stok harus atomik supaya tidak terjadi race condition ketika dua request checkout datang bersamaan untuk produk yang sama. Gunakan UPDATE dengan kondisi `stock >= qty` langsung di dalam query — jangan baca dulu baru update. Jika ada satu item saja yang stoknya kurang, batalkan seluruh checkout dan kembalikan 409 beserta informasi produk mana yang gagal. Sekalian buatkan juga test-nya, termasuk skenario stok pas-pasan dan checkout yang bersamaan.

**Kenapa krusial:** ini inti logika bisnis project — jika pengurangan stok tidak atomik, dua checkout bersamaan bisa membuat stok menjadi negatif (oversold). Prompt ini menekankan `UPDATE ... WHERE stock >= qty` sebagai satu statement atomik, dan hasilnya proses checkout berjalan race-safe dengan test untuk skenario konkuren yang lolos.

### 2. Logic cart: kalkulasi total dan pembatasan qty oleh stok — Frontend

> Tolong perbaiki logic cart di frontend. Requirement-nya: cart disimpan di localStorage supaya tidak hilang saat halaman di-refresh, dan qty sebuah item tidak boleh melebihi stok produknya — jika user terus menambah qty, batasi di angka stok yang tersedia. Pastikan juga kalkulasi subtotal per item dan grand total selalu benar, termasuk saat item dihapus atau qty diubah. Selain itu, jika ada produk di cart yang sudah tidak ada lagi di katalog (misalnya sudah dihapus dari backend), tangani dengan baik supaya halaman tidak error.

**Kenapa krusial:** cart adalah sumber kebenaran sisi klien sebelum checkout — jika pembatasan qty dan kalkulasi total salah, user bisa checkout melebihi stok atau melihat total yang keliru. Hasilnya cart tersimpan persisten di localStorage, qty selalu dibatasi oleh stok, dan total selalu konsisten dengan isi cart.

### 3. Smoke test environment di CI — DevOps

> Tolong siapkan pipeline CI untuk project ini. Setiap push harus menjalankan build backend dan frontend, lalu menjalankan seluruh test. Setelah itu tambahkan step smoke test: nyalakan backend secara nyata, lalu panggil endpoint health-nya dan coba satu flow dasar (list produk dan checkout) untuk memastikan aplikasi benar-benar berjalan, bukan sekadar lolos kompilasi. Jika ada step yang gagal, pipeline harus gagal dengan pesan yang jelas menunjukkan di mana masalahnya. Usahakan tidak memerlukan service eksternal yang rumit — yang penting hasilnya reproducible di runner.

**Kenapa krusial:** smoke test menangkap masalah yang tidak terlihat dari unit test saja (misalnya konfigurasi environment yang salah atau aplikasi gagal start). Hasilnya pipeline CI menjalankan build → test → smoke test secara end-to-end, dan gagal dengan pesan yang jelas jika ada yang rusak.
