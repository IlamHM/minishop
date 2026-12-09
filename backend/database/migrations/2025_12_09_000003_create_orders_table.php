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
            DB::statement("CREATE TABLE orders (
                id           INTEGER PRIMARY KEY AUTOINCREMENT,
                total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
                status       TEXT    NOT NULL DEFAULT 'completed' CHECK (status IN ('completed')),
                created_at   TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
            )");

            return;
        }

        // PostgreSQL (production) — cross-DB Schema builder.
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('total_amount');
            $table->string('status')->default('completed');
            $table->timestamp('created_at')->nullable();
        });

        DB::statement('ALTER TABLE orders ADD CONSTRAINT orders_total_amount_check CHECK (total_amount >= 0)');
        DB::statement("ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('completed'))");
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
