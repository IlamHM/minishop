<?php

namespace Database\Seeders;

use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Seed 16 produk dummy sesuai database-schema.md §4.
     * Idempotent: skip bila tabel products sudah terisi.
     */
    public function run(): void
    {
        if (Product::count() !== 0) {
            return;
        }

        $products = [
            ['name' => 'Kopi Arabika Gayo 200g', 'description' => 'Biji kopi arabika premium dari dataran tinggi Gayo, sangrai medium.', 'price' => 95000, 'category' => 'Minuman', 'stock' => 20, 'slug' => 'kopi'],
            ['name' => 'Teh Melati Celup isi 25', 'description' => 'Teh melati wangi isi 25 kantong celup.', 'price' => 25000, 'category' => 'Minuman', 'stock' => 50, 'slug' => 'teh'],
            ['name' => 'Cokelat Batang 70%', 'description' => 'Cokelat dark 70% tanpa tambahan susu, 100g.', 'price' => 42000, 'category' => 'Makanan', 'stock' => 35, 'slug' => 'cokelat'],
            ['name' => 'Keripik Singkong Balado', 'description' => 'Keripik singkong renyah rasa balado pedas manis, 150g.', 'price' => 18000, 'category' => 'Makanan', 'stock' => 60, 'slug' => 'keripik'],
            ['name' => 'Totebag Kanvas Polos', 'description' => 'Totebag kanvas tebal polos, kuat dan ramah lingkungan.', 'price' => 25000, 'category' => 'Aksesoris', 'stock' => 15, 'slug' => 'totebag'],
            ['name' => 'Topi Baseball Hitam', 'description' => 'Topi baseball warna hitam, adjustable strap.', 'price' => 75000, 'category' => 'Aksesoris', 'stock' => 12, 'slug' => 'topi'],
            ['name' => 'Madu Hutan 250ml', 'description' => 'Madu hutan murni tanpa campuran, kemasan 250ml.', 'price' => 88000, 'category' => 'Makanan', 'stock' => 25, 'slug' => 'madu'],
            ['name' => 'Tumbler Stainless 500ml', 'description' => 'Tumbler stainless steel 500ml, tahan panas/dingin.', 'price' => 120000, 'category' => 'Aksesoris', 'stock' => 8, 'slug' => 'tumbler'],
            ['name' => 'Jus Mangga Botol 300ml', 'description' => 'Jus mangga segar tanpa pengawet, kemasan botol 300ml.', 'price' => 15000, 'category' => 'Minuman', 'stock' => 40, 'slug' => 'jus-mangga'],
            ['name' => 'Air Mineral Alkaline 600ml', 'description' => 'Air mineral alkaline pH 8+, kemasan 600ml.', 'price' => 12000, 'category' => 'Minuman', 'stock' => 100, 'slug' => 'air-alkaline'],
            ['name' => 'Kopi Susu Botol 250ml', 'description' => 'Kopi susu gula aren siap minum, botol 250ml.', 'price' => 18000, 'category' => 'Minuman', 'stock' => 45, 'slug' => 'kopi-susu'],
            ['name' => 'Roti Gandum Utuh 400g', 'description' => 'Roti gandum utuh rendah gula, cocok untuk sarapan.', 'price' => 32000, 'category' => 'Makanan', 'stock' => 22, 'slug' => 'roti-gandum'],
            ['name' => 'Sereal Oat Cokelat 300g', 'description' => 'Sereal oat rasa cokelat dengan tambahan kacang almond.', 'price' => 55000, 'category' => 'Makanan', 'stock' => 18, 'slug' => 'sereal-oat'],
            ['name' => 'Sambal Bajak Teri 200g', 'description' => 'Sambal bajak teri pedas gurih, homemade tanpa MSG.', 'price' => 38000, 'category' => 'Makanan', 'stock' => 30, 'slug' => 'sambal-bajak'],
            ['name' => 'Gantungan Kunci Kulit', 'description' => 'Gantungan kunci kulit asli buatan tangan, warna cokelat.', 'price' => 45000, 'category' => 'Aksesoris', 'stock' => 27, 'slug' => 'ganci-kulit'],
            ['name' => 'Botol Minum Lipat Silikon', 'description' => 'Botol minum silikon bisa dilipat, kapasitas 550ml.', 'price' => 65000, 'category' => 'Aksesoris', 'stock' => 14, 'slug' => 'botol-lipat'],
        ];

        foreach ($products as $data) {
            $slug = $data['slug'];
            unset($data['slug']);

            Product::create($data + [
                'image_url' => "https://picsum.photos/seed/{$slug}/600/400",
            ]);
        }
    }
}
