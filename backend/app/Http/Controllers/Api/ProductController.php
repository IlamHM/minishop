<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * GET /api/products — list produk publik: search (LIKE nama), filter
     * kategori, pagination page/limit (limit 1–50, default 12).
     */
    public function index(Request $request)
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = (int) $request->query('limit', 12);
        $limit = max(1, min(50, $limit));

        $query = Product::query()->orderBy('id');

        if ($search = $request->query('search')) {
            $query->where('name', 'LIKE', '%' . $search . '%');
        }

        if ($category = $request->query('category')) {
            $query->where('category', $category);
        }

        $total = $query->count();
        $totalPages = (int) ceil($total / $limit);

        $products = $query
            ->skip(($page - 1) * $limit)
            ->take($limit)
            ->get()
            ->map(fn (Product $p) => $p->toApiArray())
            ->all();

        return response()->json([
            'data' => $products,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => $totalPages,
            ],
        ]);
    }

    /**
     * GET /api/products/categories — daftar kategori unik, urut alfabetis.
     */
    public function categories()
    {
        $categories = Product::query()
            ->select('category')
            ->distinct()
            ->orderBy('category')
            ->pluck('category')
            ->all();

        return response()->json(['data' => $categories]);
    }

    /**
     * GET /api/products/:id — detail produk.
     */
    public function show(int $id)
    {
        $product = Product::find($id);

        if (! $product) {
            return response()->json([
                'error' => [
                    'code' => 'NOT_FOUND',
                    'message' => 'Produk tidak ditemukan.',
                    'details' => null,
                ],
            ], 404);
        }

        return response()->json($product->toApiArray());
    }
}
