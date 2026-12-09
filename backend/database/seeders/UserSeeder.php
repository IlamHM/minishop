<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    /**
     * Seed akun admin dari env ADMIN_EMAIL / ADMIN_PASSWORD.
     * Idempotent: skip bila tabel users sudah terisi.
     */
    public function run(): void
    {
        if (User::count() !== 0) {
            return;
        }

        User::create([
            'email' => env('ADMIN_EMAIL', 'admin@minishop.local'),
            'password_hash' => Hash::make(env('ADMIN_PASSWORD', 'admin123')),
            'role' => 'admin',
        ]);
    }
}
