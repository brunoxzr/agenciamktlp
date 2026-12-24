<?php

namespace App\Http\Middleware;

use App\Models\Order;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function share(Request $request): array
    {
        $user = $request->user();

        return array_merge(parent::share($request), [
            'company' => function () use ($request) {
                $company = Setting::read('company');

                // e-mail interno de aviso não sai no código do site
                return $request->is('admin*') ? $company : collect($company)->except(['notify_email', 'deadline_alert_days'])->all();
            },
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'result' => fn () => $request->session()->get('result'),
            ],
            'auth' => ['user' => $user?->only(['id', 'name', 'email', 'role'])],
            'newOrders' => fn () => $user && $request->is('admin*') ? Order::where('status', 'nova')->count() : 0,
        ]);
    }
}
