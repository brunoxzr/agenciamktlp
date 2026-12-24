<?php

use App\Http\Middleware\EnsureActive;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SecurityHeaders;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [HandleInertiaRequests::class, SecurityHeaders::class]);
        $middleware->alias(['active' => EnsureActive::class]);
        $middleware->redirectGuestsTo(fn () => route('admin.login'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Páginas de erro com a cara da marca. Em dev, o 500 continua mostrando o stack trace.
        $exceptions->respond(function ($response, \Throwable $e, Request $request) {
            $status = $response->getStatusCode();
            if (! in_array($status, [403, 404, 419, 429, 500, 503], true) || $request->expectsJson()) {
                return $response;
            }
            if ($status >= 500 && app()->hasDebugModeEnabled()) {
                return $response;
            }
            if ($status === 419) {
                return back()->with('error', 'A página ficou muito tempo aberta. Tente de novo.');
            }
            if ($status === 429 && ! $request->isMethod('GET')) {
                return back()->with('error', 'Muitas tentativas seguidas. Espere um minuto e tente de novo.');
            }
            try {
                return Inertia::render('Error', ['status' => $status])->toResponse($request)->setStatusCode($status);
            } catch (\Throwable) {
                return $response;
            }
        });
    })->create();
