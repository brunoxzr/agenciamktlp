<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Event;
use App\Models\Order;
use App\Models\OrderTask;
use App\Models\Service;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(): Response
    {
        // no quadro, as encerradas ficam só 30 dias; a lista completa por cliente está no CRM
        $orders = Order::with(['client:id,name,business,phone', 'user:id,name'])
            ->withCount(['tasks', 'tasks as done_count' => fn ($q) => $q->where('done', true)])
            ->where(fn ($q) => $q->whereNotIn('status', Order::CLOSED)->orWhere('updated_at', '>=', now()->subDays(30)))
            ->orderByRaw('due_at is null')->orderBy('due_at')->latest('id')->get();

        return Inertia::render('Admin/Orders', ['orders' => $orders, ...$this->options()]);
    }

    public function show(Order $order): Response
    {
        return Inertia::render('Admin/Order', [
            'order' => $order->load(['client', 'user:id,name', 'tasks', 'events' => fn ($q) => $q->orderBy('starts_at'), 'logs' => fn ($q) => $q->with('user:id,name')->latest('id')]),
            'eventTypes' => Event::TYPES,
            ...$this->options(),
        ]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            ...$this->rules(),
            'client_id' => ['nullable', 'required_without:client_name', 'exists:clients,id'],
            'client_name' => ['nullable', 'required_without:client_id', 'string', 'max:120'],
            'client_phone' => ['nullable', 'string', 'max:30'],
        ], ['client_id.required_without' => 'Escolha um cliente ou cadastre um novo.', 'client_name.required_without' => 'Informe o nome do cliente.']);

        $order = DB::transaction(function () use ($data) {
            if (empty($data['client_id'])) {
                $phone = Client::normalizePhone($data['client_phone'] ?? null);
                $client = $phone ? Client::firstOrCreate(['phone' => $phone], ['name' => $data['client_name']]) : Client::create(['name' => $data['client_name']]);
                $data['client_id'] = $client->id;
            }
            $order = Order::create([...$this->attributes($data), 'client_id' => $data['client_id'], 'status' => 'nova', 'source' => 'manual'])->refresh();
            $order->log('Comanda aberta no painel');
            if ($data['status'] !== 'nova') {
                $order->moveTo($data['status']);
            }

            return $order;
        });

        return redirect("/admin/comandas/{$order->id}")->with('success', "Comanda {$order->code} aberta.");
    }

    public function update(Request $request, Order $order)
    {
        $data = $request->validate($this->rules());
        $old = $order->only(['due_at', 'value_cents', 'user_id']);
        $order->update($this->attributes($data));
        if ($old['due_at']?->toDateString() !== $order->due_at?->toDateString()) {
            $order->log('Prazo: ' . ($order->due_at?->format('d/m/Y') ?? 'removido'));
        }
        if ($old['value_cents'] !== $order->value_cents) {
            $order->log('Valor: ' . ($order->value_cents === null ? 'removido' : 'R$ ' . number_format($order->value_cents / 100, 2, ',', '.')));
        }
        if ($old['user_id'] !== $order->user_id) {
            $order->log('Responsável: ' . ($order->user_id ? User::find($order->user_id)->name : 'ninguém'));
        }
        $order->moveTo($data['status']);

        return back()->with('success', 'Comanda salva.');
    }

    public function move(Request $request, Order $order)
    {
        $order->moveTo($request->validate(['status' => ['required', Rule::in(array_keys(Order::STATUSES))]])['status']);

        return back();
    }

    public function destroy(Order $order)
    {
        $order->delete();

        return redirect('/admin/comandas')->with('success', "Comanda {$order->code} excluída.");
    }

    public function storeTask(Request $request, Order $order)
    {
        $order->tasks()->create($request->validate(['title' => ['required', 'string', 'max:200']]));

        return back();
    }

    public function updateTask(Request $request, Order $order, OrderTask $task)
    {
        $task->update($request->validate(['done' => ['required', 'boolean']]));

        return back();
    }

    public function destroyTask(Order $order, OrderTask $task)
    {
        $task->delete();

        return back();
    }

    private function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:200'],
            'service' => ['nullable', 'string', 'max:160'],
            'status' => ['required', Rule::in(array_keys(Order::STATUSES))],
            'priority' => ['required', Rule::in(array_keys(Order::PRIORITIES))],
            'value' => ['nullable', 'numeric', 'min:0', 'max:99999999'],
            'due_at' => ['nullable', 'date_format:Y-m-d'],
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'notes' => ['nullable', 'string', 'max:5000'],
        ];
    }

    private function attributes(array $data): array
    {
        return [
            ...collect($data)->only(['title', 'service', 'priority', 'due_at', 'notes'])->all(),
            'user_id' => isset($data['user_id']) ? (int) $data['user_id'] : null,
            'value_cents' => isset($data['value']) ? (int) round($data['value'] * 100) : null,
        ];
    }

    private function options(): array
    {
        return [
            'statuses' => Order::STATUSES,
            'priorities' => Order::PRIORITIES,
            'team' => User::where('active', true)->orderBy('name')->get(['id', 'name']),
            'services' => Service::orderBy('order')->pluck('name'),
            'clients' => Client::orderBy('name')->get(['id', 'name', 'business']),
        ];
    }
}
