<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreProductRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Dipakai untuk POST (create) dan PUT (full update) — semua field wajib
     * kecuali description & imageUrl yang opsional, sesuai kontrak.
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string', 'max:2000'],
            'price' => ['required', 'integer', 'min:0'],
            'category' => ['required', 'string', 'max:100'],
            'imageUrl' => ['nullable', 'url'],
            'stock' => ['required', 'integer', 'min:0'],
        ];
    }
}
