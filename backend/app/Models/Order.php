<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    /** DDL orders hanya punya created_at (default DB), tanpa updated_at. */
    public $timestamps = false;

    protected $fillable = [
        'total_amount',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'total_amount' => 'integer',
            'created_at' => 'datetime',
        ];
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    /**
     * Representasi detail order sesuai kontrak (response checkout & detail admin).
     */
    public function toApiArray(): array
    {
        return [
            'id' => $this->id,
            'totalAmount' => $this->total_amount,
            'status' => $this->status,
            'createdAt' => $this->created_at?->toIso8601String(),
            'items' => $this->items->map(fn (OrderItem $item) => $item->toApiArray())->all(),
        ];
    }
}
