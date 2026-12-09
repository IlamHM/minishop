<?php

namespace App\Services;

use App\Exceptions\InsufficientStockException;
use App\Exceptions\ProductNotFoundCheckoutException;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

class CheckoutService
{
    /**
     * Proses checkout dalam satu transaksi DB.
     *
     * @param  array<int, array{productId:int, qty:int}>  $items
     *
     * Perilaku (sesuai kontrak §4 POST /orders):
     * - productId tak dikenal → throw ProductNotFoundCheckoutException (404)
     * - stok kurang → conditional decrement atomik where('stock','>=',qty)
     *   mengembalikan 0 rows → kumpulkan → throw InsufficientStockException
     *   → rollback total (409)
     * - harga & subtotal dari harga di DB saat transaksi (bukan client)
     */
    public function checkout(array $items): Order
    {
        return DB::transaction(function () use ($items) {
            $insufficient = [];
            $lineItems = [];
            $total = 0;

            foreach ($items as $item) {
                $productId = (int) $item['productId'];
                $qty = (int) $item['qty'];

                $product = Product::find($productId);

                if (! $product) {
                    throw new ProductNotFoundCheckoutException($productId);
                }

                // Conditional update atomik: UPDATE ... SET stock = stock - qty
                // WHERE id = ? AND stock >= qty — menang race condition dua checkout
                $affected = Product::where('id', $productId)
                    ->where('stock', '>=', $qty)
                    ->decrement('stock', $qty);

                if ($affected === 0) {
                    $insufficient[] = [
                        'productId' => $productId,
                        'productName' => $product->name,
                        'requestedQty' => $qty,
                        'availableStock' => Product::where('id', $productId)->value('stock'),
                    ];

                    continue;
                }

                $subtotal = $product->price * $qty;
                $total += $subtotal;

                $lineItems[] = [
                    'product_id' => $productId,
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'qty' => $qty,
                    'subtotal' => $subtotal,
                ];
            }

            if ($insufficient !== []) {
                throw new InsufficientStockException($insufficient);
            }

            $order = Order::create([
                'total_amount' => $total,
                'status' => 'completed',
            ]);

            foreach ($lineItems as $line) {
                $order->items()->create($line);
            }

            // Ambil kembali created_at yang diisi default DB (model tidak
            // auto-fill karena timestamps=false pada tabel orders).
            $order->refresh()->load('items');

            return $order;
        });
    }
}
