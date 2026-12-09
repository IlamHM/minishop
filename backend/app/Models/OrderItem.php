<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderItem extends Model
{
    /** DDL order_items tanpa timestamps. */
    public $timestamps = false;

    protected $fillable = [
        'order_id',
        'product_id',
        'product_name',
        'unit_price',
        'qty',
        'subtotal',
    ];

    protected function casts(): array
    {
        return [
            'unit_price' => 'integer',
            'qty' => 'integer',
            'subtotal' => 'integer',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /**
     * Representasi item sesuai kontrak (snapshot harga & nama).
     */
    public function toApiArray(): array
    {
        return [
            'productId' => $this->product_id,
            'productName' => $this->product_name,
            'unitPrice' => $this->unit_price,
            'qty' => $this->qty,
            'subtotal' => $this->subtotal,
        ];
    }
}
