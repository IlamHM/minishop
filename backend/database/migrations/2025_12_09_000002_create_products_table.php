<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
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
    }

    public function down(): void
    {
        DB::statement('DROP TABLE IF EXISTS products');
    }
};
