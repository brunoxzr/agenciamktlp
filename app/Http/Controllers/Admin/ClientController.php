<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\ClientNote;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Clients', [
            'clients' => Client::withCount('orders')
                ->withSum(['orders as delivered_cents' => fn ($q) => $q->where('status', 'entregue')], 'value_cents')
                ->withMax('orders', 'created_at')->latest('id')->get(),
            ...$this->options(),
        ]);
    }

    public function show(Client $client): Response
    {
        return Inertia::render('Admin/Client', [
            'client' => $client->load(['orders' => fn ($q) => $q->latest('id'), 'notes' => fn ($q) => $q->with('user:id,name')->latest('id')]),
            'statuses' => Order::STATUSES,
            ...$this->options(),
        ]);
    }

    public function store(Request $request)
    {
        $client = Client::create($this->data($request));

        return redirect("/admin/clientes/{$client->id}")->with('success', 'Cliente cadastrado.');
    }

    public function update(Request $request, Client $client)
    {
        $client->update($this->data($request, $client));

        return back()->with('success', 'Cadastro salvo.');
    }

    public function destroy(Client $client)
    {
        if ($client->orders()->exists()) {
            return back()->with('error', 'Este cliente tem comandas. Exclua as comandas antes ou marque como inativo.');
        }
        $client->delete();

        return redirect('/admin/clientes')->with('success', 'Cliente removido.');
    }

    public function storeNote(Request $request, Client $client)
    {
        $client->notes()->create([...$request->validate(['body' => ['required', 'string', 'max:3000']]), 'user_id' => $request->user()->id]);

        return back();
    }

    public function destroyNote(Client $client, ClientNote $note)
    {
        $note->delete();

        return back();
    }

    private function data(Request $request, ?Client $client = null): array
    {
        $request->merge(['phone' => Client::normalizePhone($request->input('phone'))]);

        return $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'business' => ['nullable', 'string', 'max:160'],
            'phone' => ['nullable', 'regex:/^\d{10,15}$/', Rule::unique('clients')->ignore($client)],
            'email' => ['nullable', 'email', 'max:190'],
            'instagram' => ['nullable', 'string', 'max:120'],
            'city' => ['nullable', 'string', 'max:80'],
            'type' => ['required', Rule::in(array_keys(Client::TYPES))],
            'stage' => ['required', Rule::in(array_keys(Client::STAGES))],
            'about' => ['nullable', 'string', 'max:3000'],
        ]);
    }

    private function options(): array
    {
        return ['types' => Client::TYPES, 'stages' => Client::STAGES];
    }
}
