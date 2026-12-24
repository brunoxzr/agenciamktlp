<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Settings', ['settings' => Setting::read('company'), 'mailReady' => ! in_array(config('mail.default'), ['log', 'array'], true)]);
    }

    public function update(Request $request)
    {
        $request->merge(['whatsapp' => Client::normalizePhone($request->input('whatsapp'))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'whatsapp' => ['required', 'regex:/^\d{12,15}$/'],
            'email' => ['nullable', 'email', 'max:190'],
            'instagram' => ['nullable', 'string', 'max:60', 'regex:/^@?[A-Za-z0-9._]+$/'],
            'city' => ['required', 'string', 'max:120'],
            'region' => ['required', 'array', 'min:1', 'max:20'],
            'region.*' => ['string', 'max:60'],
            'document' => ['nullable', 'string', 'max:30'],
            'notify_email' => ['nullable', 'email', 'max:190'],
            'deadline_alert_days' => ['required', 'integer', 'min:0', 'max:30'],
        ], ['whatsapp.regex' => 'Informe o WhatsApp com DDD.']);
        $data['instagram'] = ltrim((string) $data['instagram'], '@');
        Setting::write('company', array_map(fn ($v) => $v ?? '', $data));

        return back()->with('success', 'Configurações salvas.');
    }

    /** Planilha com as comandas, pronta pro Excel em português. */
    public function export()
    {
        return response()->streamDownload(function () {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF");
            $put = fn (array $row) => fputcsv($out, array_map(
                // texto vindo do formulário não pode virar fórmula no Excel
                fn ($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'" . $v : $v, $row), ';', escape: '');
            $put(['Comanda', 'Título', 'Cliente', 'WhatsApp', 'Serviço', 'Etapa', 'Valor', 'Prazo', 'Origem', 'Aberta em']);
            \App\Models\Order::with('client')->orderBy('id')->chunk(200, function ($orders) use ($put) {
                foreach ($orders as $o) {
                    $put([$o->code, $o->title, $o->client->name, $o->client->phone, $o->service, $o::STATUSES[$o->status],
                        $o->value_cents === null ? '' : number_format($o->value_cents / 100, 2, ',', ''), $o->due_at?->format('d/m/Y'),
                        $o->source, $o->created_at->format('d/m/Y H:i')]);
                }
            });
            fclose($out);
        }, 'comandas-' . now()->format('Y-m-d') . '.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }
}
