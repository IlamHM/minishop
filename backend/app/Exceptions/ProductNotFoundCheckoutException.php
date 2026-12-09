<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Dilempar saat checkout berisi productId yang tidak ada di DB.
 * Handler mengubahnya menjadi response 404 NOT_FOUND.
 */
class ProductNotFoundCheckoutException extends RuntimeException
{
    public function __construct(private int $productId)
    {
        parent::__construct("Produk dengan id {$productId} tidak ditemukan.");
    }

    public function productId(): int
    {
        return $this->productId;
    }
}
