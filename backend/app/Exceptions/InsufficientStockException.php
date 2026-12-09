<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Dilempar saat ada item yang stoknya tidak mencukupi saat checkout.
 * Handler mengubahnya menjadi response 409 INSUFFICIENT_STOCK.
 */
class InsufficientStockException extends RuntimeException
{
    /**
     * @param  array<int, array{productId:int, productName:string, requestedQty:int, availableStock:int}>  $items
     */
    public function __construct(private array $items)
    {
        parent::__construct('Stok tidak mencukupi untuk beberapa produk');
    }

    public function items(): array
    {
        return $this->items;
    }
}
