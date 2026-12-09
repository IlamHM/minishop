<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Models\Product;

class ProductController extends Controller
{
    /**
     * POST /api/admin/products — tambah produk (admin).
     */
    public function store(StoreProductRequest $request)
    {
        $data = $request->validated();

        $product = Product::create([
            'name' => $data['name'],
            'description' => $data['description'] ?? '',
            'price' => $data['price'],
            'category' => $data['category'],
            'image_url' => $data['imageUrl'] ?? '',
            'stock' => $data['stock'],
        ]);

        return response()->json($product->toApiArray(), 201);
    }

    /**
     * PUT /api/admin/products/:id — full update produk (admin).
     */
    public function update(StoreProductRequest $request, int $id)
    {
        $product = Product::find($id);

        if (! $product) {
            return $this->notFound();
        }

        $data = $request->validated();

        $product->update([
            'name' => $data['name'],
            'description' => $data['description'] ?? '',
            'price' => $data['price'],
            'category' => $data['category'],
            'image_url' => $data['imageUrl'] ?? '',
            'stock' => $data['stock'],
        ]);

        return response()->json($product->toApiArray());
    }

    /**
     * DELETE /api/admin/products/:id — hard delete (admin). Snapshot di
     * order_items tetap utuh; product_id di order_items SET NULL via FK.
     */
    public function destroy(int $id)
    {
        $product = Product::find($id);

        if (! $product) {
            return $this->notFound();
        }

        $product->delete();

        return response()->noContent();
    }

    private function notFound()
    {
        return response()->json([
            'error' => [
                'code' => 'NOT_FOUND',
                'message' => 'Produk tidak ditemukan.',
                'details' => null,
            ],
        ], 404);
    }
}
