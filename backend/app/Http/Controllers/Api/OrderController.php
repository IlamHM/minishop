<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CheckoutRequest;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    /**
     * POST /api/orders — checkout publik. Semua logic di CheckoutService;
     * exception dilempar ke handler (409/404) sesuai kontrak.
     */
    public function store(CheckoutRequest $request, CheckoutService $service): JsonResponse
    {
        $order = $service->checkout($request->validated()['items']);

        return response()->json($order->toApiArray(), 201);
    }
}
