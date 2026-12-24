<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Event;
use App\Models\Order;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Agenda do mês: compromissos + prazos das comandas no mesmo calendário. */
class EventController extends Controller
{
    public function index(Request $request): Response
    {
        $month = preg_match('/^\d{4}-(0[1-9]|1[0-2])$/', (string) $request->query('mes')) ? $request->query('mes') : now()->format('Y-m');
        $first = Carbon::createFromFormat('!Y-m', $month);
        $range = [$first->copy()->startOfWeek(Carbon::SUNDAY), $first->copy()->endOfMonth()->endOfWeek(Carbon::SATURDAY)];

        return Inertia::render('Admin/Agenda', [
            'month' => $month,
            'events' => Event::with(['client:id,name', 'order:id,title', 'user:id,name'])->whereBetween('starts_at', $range)->orderBy('starts_at')->get(),
            'deadlines' => Order::with('client:id,name')->where('status', '!=', 'cancelada')
                ->whereDate('due_at', '>=', $range[0])->whereDate('due_at', '<=', $range[1])
                ->get(['id', 'title', 'status', 'due_at', 'client_id']),
            'types' => Event::TYPES,
            'clients' => Client::orderBy('name')->get(['id', 'name']),
            'orders' => Order::open()->latest('id')->get(['id', 'title', 'client_id']),
            'team' => User::where('active', true)->orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        Event::create($this->data($request));

        return back()->with('success', 'Compromisso marcado.');
    }

    public function update(Request $request, Event $event)
    {
        $event->update($this->data($request));

        return back()->with('success', 'Compromisso salvo.');
    }

    public function destroy(Event $event)
    {
        $event->delete();

        return back()->with('success', 'Compromisso removido.');
    }

    private function data(Request $request): array
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'type' => ['required', Rule::in(array_keys(Event::TYPES))],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'place' => ['nullable', 'string', 'max:200'],
            'order_id' => ['nullable', 'exists:orders,id'],
            'client_id' => ['nullable', 'exists:clients,id'],
            'user_id' => ['nullable', 'exists:users,id'],
            'notes' => ['nullable', 'string', 'max:3000'],
            'done' => ['boolean'],
        ]);
        // compromisso de uma comanda é sempre do cliente dela
        if (! empty($data['order_id'])) {
            $data['client_id'] = Order::find($data['order_id'])->client_id;
        }

        return $data;
    }
}
