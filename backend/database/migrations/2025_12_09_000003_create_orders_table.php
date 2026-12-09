<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement("CREATE TABLE orders (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
            status       TEXT    NOT NULL DEFAULT 'completed' CHECK (status IN ('completed')),
            created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        )");
    }

    public function down(): void
    {
        DB::statement('DROP TABLE IF EXISTS orders');
    }
};
