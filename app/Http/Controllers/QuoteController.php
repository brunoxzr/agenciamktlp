<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Order;
use App\Models\Service;
use App\Models\Setting;
use App\Support\Quiz;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Formulário do site → cliente no CRM + comanda nova no painel. */
class QuoteController extends Controller
{
    public function show(Request $request): Response
    {
        $service = Service::where('active', true)->find($request->integer('servico'));

        return Inertia::render('Quote', [
            'questions' => Quiz::QUESTIONS,
            'service' => $service ? ['id' => $service->id, 'name' => $service->name, 'answer' => Quiz::TRACKS[$service->track]] : null,
            'city' => mb_substr((string) $request->string('cidade')->trim(), 0, 80),
            'creator' => $request->query('perfil') === 'criador',
        ])->withViewData(['seo' => [
            'title' => 'Orçamento de vídeo em Assaí e região | Agência LP',
            'description' => 'Peça orçamento de gravação, edição de Reels, drone ou campanha com criadores. São três perguntas e a Agência LP responde no seu WhatsApp.',
        ]]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            ...$this->contactRules(),
            'answers' => ['required', 'array', 'list', 'size:' . count(Quiz::QUESTIONS)],
            ...collect(Quiz::QUESTIONS)->mapWithKeys(fn ($q, $i) => ["answers.{$i}" => ['required', 'integer', Rule::in(array_keys($q['options']))]])->all(),
            'due_at' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:today'],
            'service_id' => ['nullable', 'integer'],
            'city' => ['nullable', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ], $this->messages());

        $answers = array_map('intval', $data['answers']);
        $recommendation = Quiz::recommend($answers);
        $summary = Quiz::describe($answers);
        if (! empty($data['city'])) {
            $summary[] = ['label' => 'Cidade', 'value' => $data['city']];
        }
        $service = Service::find($data['service_id'] ?? 0)?->name ?? $recommendation['title'];

        $order = $this->open($data, 'cliente', [
            'title' => $service . ' · ' . (($data['business'] ?? null) ?: $data['name']),
            'service' => $service,
            'priority' => $answers[2] === 0 ? 'alta' : 'normal',
            'due_at' => $data['due_at'] ?? null,
            'answers' => $summary,
            'recommendation' => $recommendation['title'] . '. ' . $recommendation['text'],
            'notes' => $data['notes'] ?? null,
        ]);

        return back()->with('result', [
            'kind' => 'orcamento',
            'code' => $order->code,
            'name' => $data['name'],
            'whatsapp' => $this->whatsapp([
                "Olá! Pedi um orçamento no site da Agência LP. Comanda {$order->code}.",
                '',
                'Nome: ' . $data['name'],
                ...(($data['business'] ?? null) ? ['Negócio / Instagram: ' . $data['business']] : []),
                ...array_map(fn ($s) => "{$s['label']}: {$s['value']}", $summary),
            ]),
        ]);
    }

    public function storeCreator(Request $request)
    {
        $data = $request->validate([
            ...$this->contactRules(),
            'instagram' => ['required', 'string', 'max:120'],
            'city' => ['required', 'string', 'max:80'],
        ], $this->messages());

        $order = $this->open($data, 'criador', [
            'title' => 'Parceria · ' . $data['instagram'],
            'service' => 'Parceria com criador',
            'answers' => [
                ['label' => 'Perfil', 'value' => $data['instagram']],
                ['label' => 'Cidade', 'value' => $data['city']],
            ],
        ]);

        return back()->with('result', [
            'kind' => 'criador',
            'code' => $order->code,
            'name' => $data['name'],
            'whatsapp' => $this->whatsapp([
                'Olá! Sou criador(a) de conteúdo da região e tenho interesse em parcerias com a Agência LP.',
                "Perfil: {$data['instagram']}",
                "Cidade: {$data['city']}",
            ]),
        ]);
    }

    private function contactRules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', 'regex:/^(?:\D*\d){10,13}\D*$/'],
            'business' => ['nullable', 'string', 'max:160'],
            'privacy' => ['accepted'],
            'website' => ['nullable', 'size:0'], // armadilha pra robô: precisa vir vazio
        ];
    }

    private function messages(): array
    {
        return ['phone.regex' => 'Confira o número, com DDD.'];
    }

    private function open(array $data, string $type, array $order): Order
    {
        $order = DB::transaction(function () use ($data, $type, $order) {
            // telefone já conhecido: a comanda vai pro cadastro existente, sem mexer no que a equipe preencheu
            $client = Client::firstOrCreate(['phone' => Client::normalizePhone($data['phone'])], [
                'name' => $data['name'],
                'business' => $data['business'] ?? null,
                'instagram' => $data['instagram'] ?? (str_starts_with($data['business'] ?? '', '@') ? $data['business'] : null),
                'city' => $data['city'] ?? null,
                'type' => $type,
            ]);
            $order = Order::create([...$order, 'client_id' => $client->id, 'source' => 'site', 'status' => 'nova'])->refresh();
            $order->log($client->wasRecentlyCreated || $client->name === $data['name']
                ? 'Comanda aberta pelo site'
                : "Comanda aberta pelo site por {$data['name']}");

            return $order;
        });

        $this->notify($order);

        return $order;
    }

    /** Aviso por e-mail depois da resposta: SMTP lento ou fora do ar não atrapalha o cliente. */
    private function notify(Order $order): void
    {
        $to = Setting::read('company')['notify_email'];
        if (! $to) {
            return;
        }
        defer(function () use ($order, $to) {
            try {
                Mail::raw("{$order->title}\n{$order->client->name}\n\n" . url("/admin/comandas/{$order->id}"),
                    fn ($m) => $m->to($to)->subject("Comanda nova {$order->code}"));
            } catch (\Throwable $e) {
                Log::error("[Comanda {$order->code}] aviso por e-mail falhou: " . $e->getMessage());
            }
        });
    }

    private function whatsapp(array $lines): string
    {
        return 'https://wa.me/' . Setting::read('company')['whatsapp'] . '?text=' . rawurlencode(implode("\n", $lines));
    }
}
