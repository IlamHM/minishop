<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    /**
     * GET /api/admin/orders — list order admin, urut terbaru, pagination
     * page/limit (limit max 100, default 20), itemCount per order.
     */
    public function index(Request $request)
    {
        $page = max(1, (int) $request->query('page', 1));
        $limit = max(1, min(100, (int) $request->query('limit', 20)));

        $query = Order::query()
            ->withCount('items')
            ->orderByDesc('id');

        $total = $query->count();
        $totalPages = (int) ceil($total / $limit);

        $orders = $query
            ->skip(($page - 1) * $limit)
            ->take($limit)
            ->get()
            ->map(fn (Order $order) => [
                'id' => $order->id,
                'totalAmount' => $order->total_amount,
                'status' => $order->status,
                'itemCount' => $order->items_count,
                'createdAt' => $order->created_at?->toIso8601String(),
            ])
            ->all();

        return response()->json([
            'data' => $orders,
            'pagination' => [
                'page' => $page,
                'limit' => $limit,
                'total' => $total,
                'totalPages' => $totalPages,
            ],
        ]);
    }

    /**
     * GET /api/admin/orders/:id — detail order termasuk items.
     */
    public function show(int $id)
    {
        $order = Order::with('items')->find($id);

        if (! $order) {
            return response()->json([
                'error' => [
                    'code' => 'NOT_FOUND',
                    'message' => 'Order tidak ditemukan.',
                    'details' => null,
                ],
            ], 404);
        }

        return response()->json($order->toApiArray());
    }
}
