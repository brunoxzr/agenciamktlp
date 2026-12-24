<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Event;
use App\Models\Order;
use App\Models\Setting;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $alert = (int) Setting::read('company')['deadline_alert_days'];
        $month = now()->startOfMonth();
        $byStatus = Order::selectRaw('status, count(*) as total, sum(value_cents) as value')->groupBy('status')->get()->keyBy('status');

        // 8 semanas de comandas abertas, da mais antiga pra atual
        $start = now()->startOfWeek()->subWeeks(7);
        $dates = Order::where('created_at', '>=', $start)->get(['created_at', 'source']);
        $weeks = collect(range(0, 7))->map(function ($i) use ($start, $dates) {
            $from = $start->copy()->addWeeks($i);
            $in = $dates->filter(fn ($o) => $o->created_at->betweenIncluded($from, $from->copy()->endOfWeek()));

            return ['label' => $from->format('d/m'), 'site' => $in->where('source', 'site')->count(), 'manual' => $in->where('source', 'manual')->count()];
        });

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'new' => $byStatus->get('nova')?->total ?? 0,
                'open' => Order::open()->count(),
                'open_value' => (int) Order::open()->sum('value_cents'),
                'delivered' => Order::where('status', 'entregue')->where('delivered_at', '>=', $month)->count(),
                'delivered_value' => (int) Order::where('status', 'entregue')->where('delivered_at', '>=', $month)->sum('value_cents'),
                'clients' => Client::where('created_at', '>=', $month)->count(),
            ],
            'pipeline' => collect(Order::STATUSES)->except(Order::CLOSED)->map(fn ($label, $s) => [
                'status' => $s, 'label' => $label,
                'count' => $byStatus->get($s)?->total ?? 0,
                'value' => (int) ($byStatus->get($s)?->value ?? 0),
            ])->values(),
            'weeks' => $weeks,
            'fresh' => Order::with('client:id,name,phone')->where('status', 'nova')->latest('id')->limit(5)->get(),
            'due' => Order::with('client:id,name')->open()->whereNotNull('due_at')
                ->whereDate('due_at', '<=', today()->addDays($alert))->orderBy('due_at')->limit(8)->get(),
            'alertDays' => $alert,
            'events' => Event::with('client:id,name')->where('done', false)
                ->whereBetween('starts_at', [today(), today()->addDays(7)->endOfDay()])->orderBy('starts_at')->limit(8)->get(),
            'eventTypes' => Event::TYPES,
        ]);
    }
}
