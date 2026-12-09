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
            DB::statement("CREATE TABLE products (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                name        TEXT    NOT NULL,
                description TEXT    NOT NULL DEFAULT '',
                price       INTEGER NOT NULL CHECK (price >= 0),
                category    TEXT    NOT NULL,
                image_url   TEXT    NOT NULL DEFAULT '',
                stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
                created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
                updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
            )");

            DB::statement('CREATE INDEX idx_products_name ON products (name COLLATE NOCASE)');
            DB::statement('CREATE INDEX idx_products_category ON products (category)');

            return;
        }

        // PostgreSQL (production) — cross-DB Schema builder.
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->default('');
            $table->unsignedBigInteger('price');
            $table->string('category');
            $table->string('image_url')->default('');
            $table->unsignedBigInteger('stock')->default(0);
            $table->timestamps();
        });

        DB::statement('ALTER TABLE products ADD CONSTRAINT products_price_check CHECK (price >= 0)');
        DB::statement('ALTER TABLE products ADD CONSTRAINT products_stock_check CHECK (stock >= 0)');
        DB::statement('CREATE INDEX idx_products_name ON products (LOWER(name))');

        Schema::table('products', function (Blueprint $table) {
            $table->index('category', 'idx_products_category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
