<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("CREATE TABLE order_items (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id     INTEGER NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
            product_id   INTEGER REFERENCES products (id) ON DELETE SET NULL,
            product_name TEXT    NOT NULL,
            unit_price   INTEGER NOT NULL CHECK (unit_price >= 0),
            qty          INTEGER NOT NULL CHECK (qty > 0),
            subtotal     INTEGER NOT NULL CHECK (subtotal >= 0)
        )");

        DB::statement('CREATE INDEX idx_order_items_order_id ON order_items (order_id)');
        DB::statement('CREATE INDEX idx_order_items_product_id ON order_items (product_id)');
    }

    public function down(): void
    {
        DB::statement('DROP TABLE IF EXISTS order_items');
    }
};
