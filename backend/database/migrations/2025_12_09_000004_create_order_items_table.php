<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            // Original SQLite DDL — unchanged behaviour for local dev.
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

            return;
        }

        // PostgreSQL (production) — cross-DB Schema builder.
        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('product_id')->nullable()->constrained('products')->nullOnDelete();
            $table->string('product_name');
            $table->unsignedBigInteger('unit_price');
            $table->unsignedBigInteger('qty');
            $table->unsignedBigInteger('subtotal');

            $table->index('order_id', 'idx_order_items_order_id');
            $table->index('product_id', 'idx_order_items_product_id');
        });

        DB::statement('ALTER TABLE order_items ADD CONSTRAINT order_items_unit_price_check CHECK (unit_price >= 0)');
        DB::statement('ALTER TABLE order_items ADD CONSTRAINT order_items_qty_check CHECK (qty > 0)');
        DB::statement('ALTER TABLE order_items ADD CONSTRAINT order_items_subtotal_check CHECK (subtotal >= 0)');
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
    }
};
