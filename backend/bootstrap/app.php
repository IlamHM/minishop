<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;
use App\Exceptions\InsufficientStockException;
use App\Exceptions\ProductNotFoundCheckoutException;

$makeError = function (int $status, string $code, string $message, $details = null): JsonResponse {
    return response()->json([
        'error' => [
            'code' => $code,
            'message' => $message,
            'details' => $details,
        ],
    ], $status);
};

$codeForStatus = function (int $status): string {
    return match ($status) {
        400 => 'BAD_REQUEST',
        401 => 'UNAUTHORIZED',
        403 => 'FORBIDDEN',
        404 => 'NOT_FOUND',
        405 => 'BAD_REQUEST',
        422 => 'VALIDATION_ERROR',
        default => 'INTERNAL_ERROR',
    };
};

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        // API-only: guest tidak di-redirect ke route login (yang tidak ada);
        // AuthenticationException dinormalisasi jadi 401 JSON di handler.
        $middleware->redirectGuestsTo(fn () => null);

        $middleware->alias([
            'admin' => \App\Http\Middleware\EnsureUserIsAdmin::class,
        ]);

        // Deteksi body JSON tidak valid -> 400 BAD_REQUEST
        $middleware->api(prepend: [\App\Http\Middleware\EnsureValidJsonBody::class]);
    })
    ->withExceptions(function (Exceptions $exceptions) use ($makeError, $codeForStatus) {
        // Normalisasi 422 bawaan Laravel -> format error kontrak
        $exceptions->render(function (ValidationException $e) use ($makeError) {
            $errors = $e->errors();

            return $makeError(422, 'VALIDATION_ERROR', 'Validasi gagal', $errors);
        });

        // Checkout: stok tidak cukup -> 409 INSUFFICIENT_STOCK + detail item
        $exceptions->render(function (InsufficientStockException $e) use ($makeError) {
            return $makeError(409, 'INSUFFICIENT_STOCK', $e->getMessage(), [
                'items' => $e->items(),
            ]);
        });

        // Checkout: productId tak dikenal -> 404
        $exceptions->render(function (ProductNotFoundCheckoutException $e) use ($makeError) {
            return $makeError(404, 'NOT_FOUND', $e->getMessage(), null);
        });

        // Body JSON tidak valid -> 400 BAD_REQUEST
        $exceptions->render(function (\Illuminate\Http\Exceptions\InvalidRequestException $e) use ($makeError) {
            return $makeError(400, 'BAD_REQUEST', 'Body JSON tidak valid', null);
        });

        // auth:sanctum tanpa token -> 401 UNAUTHORIZED (jangan redirect ke route login)
        $exceptions->render(function (\Illuminate\Auth\AuthenticationException $e) use ($makeError) {
            return $makeError(401, 'UNAUTHORIZED', 'Token tidak ada, tidak valid, atau sudah kadaluarsa.', null);
        });

        // Semua HTTP exception (401/403/404/...) -> format error kontrak
        $exceptions->render(function (HttpExceptionInterface $e, Request $request) use ($makeError, $codeForStatus) {
            $status = $e->getStatusCode();
            $code = $codeForStatus($status);

            $message = match ($status) {
                401 => 'Token tidak ada, tidak valid, atau sudah kadaluarsa.',
                403 => 'Akses ditolak.',
                404 => 'Resource tidak ditemukan.',
                default => $e->getMessage() !== '' ? $e->getMessage() : 'Terjadi kesalahan.',
            };

            return $makeError($status, $code, $message, null);
        });

        // Fallback 500
        $exceptions->render(function (\Throwable $e) use ($makeError, $codeForStatus) {
            $status = $e instanceof HttpExceptionInterface ? $e->getStatusCode() : 500;

            if ($status < 500) {
                return null;
            }

            return $makeError(500, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server.', null);
        });
    })->create();
