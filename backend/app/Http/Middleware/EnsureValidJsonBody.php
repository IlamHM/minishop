<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Reject request dengan Content-Type application/json tapi body tidak bisa
 * di-parse sebagai JSON -> 400 BAD_REQUEST (sesuai kontrak §Konvensi).
 */
class EnsureValidJsonBody
{
    public function handle(Request $request, Closure $next)
    {
        if ($request->isJson()) {
            $raw = $request->getContent();

            if ($raw !== '' && json_decode($raw, true) === null && json_last_error() !== JSON_ERROR_NONE) {
                return response()->json([
                    'error' => [
                        'code' => 'BAD_REQUEST',
                        'message' => 'Body JSON tidak valid',
                        'details' => null,
                    ],
                ], 400);
            }
        }

        return $next($request);
    }
}
