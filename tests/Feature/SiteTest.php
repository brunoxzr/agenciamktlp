<?php

namespace Tests\Feature;

use App\Models\{Client, Order, Person, Service};
use App\Support\Quiz;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Page;
use Tests\TestCase;

class SiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(DatabaseSeeder::class);
    }

    private function pedido(array $extra = []): array
    {
        return [...['answers' => [0, 1, 0], 'name' => 'Ana Souza', 'phone' => '(43) 99999-1234', 'privacy' => true, 'city' => 'Londrina'], ...$extra];
    }

    public function test_paginas_publicas_abrem(): void
    {
        $this->get('/')->assertOk()->assertInertia(fn (Page $p) => $p->component('Home')->has('services', 11)->has('works', 6)->has('faqs', 5)->has('people', 0));
        foreach (['/orcamento', '/privacidade', '/sitemap.xml'] as $url) {
            $this->get($url)->assertOk();
        }
        $this->get('/nao-existe')->assertNotFound();
    }

    public function test_orcamento_vira_cliente_e_comanda(): void
    {
        $this->post('/orcamento', $this->pedido())->assertSessionHasNoErrors()->assertSessionHas('result');
        $order = Order::with('client')->sole();
        $this->assertSame('nova', $order->status);
        $this->assertSame('Ana Souza', $order->client->name);
        $this->assertSame('Londrina', $order->client->city);
        $this->assertContains(['label' => 'Cidade', 'value' => 'Londrina'], $order->answers);
        $this->assertStringContainsString($order->code, urldecode(session('result')['whatsapp']));

        // mesma pessoa pedindo de novo não duplica o cadastro
        $this->post('/orcamento', $this->pedido());
        $this->assertSame([1, 2], [Client::count(), Order::count()]);
    }

    public function test_formulario_recusa_dados_ruins_e_robo(): void
    {
        $this->post('/orcamento', $this->pedido(['phone' => '123', 'privacy' => false, 'answers' => [0, 99]]))->assertSessionHasErrors(['phone', 'privacy', 'answers']);
        $this->post('/orcamento', $this->pedido(['website' => 'http://spam']))->assertSessionHasErrors('website');
        $this->assertSame(0, Order::count());
    }

    public function test_toda_combinacao_de_respostas_tem_indicacao(): void
    {
        $combos = [[]];
        foreach (Quiz::QUESTIONS as $q) {
            $combos = array_merge(...array_map(fn ($c) => array_map(fn ($o) => [...$c, $o], array_keys($q['options'])), $combos));
        }
        foreach ($combos as $c) {
            $r = Quiz::recommend($c);
            $this->assertNotEmpty($r['title']);
            $this->assertNotEmpty($r['text']);
        }
    }

    public function test_link_de_servico_ja_responde_a_primeira_pergunta(): void
    {
        $s = Service::where('track', 'divulgacao')->first();
        $this->get("/orcamento?servico={$s->id}")->assertInertia(fn (Page $p) => $p->where('service.answer', 2)->has('questions', 3));
        $this->get('/orcamento?servico=9999')->assertOk()->assertInertia(fn (Page $p) => $p->where('service', null));
    }

    public function test_criador_entra_como_parceiro(): void
    {
        $this->post('/criadores', ['name' => 'Bia', 'phone' => '43988887777', 'instagram' => '@bia', 'city' => 'Assaí', 'privacy' => true])->assertSessionHasNoErrors();
        $this->assertSame('criador', Client::sole()->type);
    }

    public function test_pagina_de_quem_faz_so_aparece_publicada(): void
    {
        $p = Person::create(['name' => 'Zé Teste', 'role' => 'Editor', 'headline' => 'Oi', 'bio' => 'História', 'active' => false]);
        $this->assertSame('ze-teste', $p->slug);
        $this->get('/quem-faz/ze-teste')->assertNotFound();
        $p->update(['active' => true]);
        $this->get('/quem-faz/ze-teste')->assertOk()->assertInertia(fn (Page $x) => $x->component('Person')->where('person.name', 'Zé Teste'));
        $this->get('/')->assertInertia(fn (Page $x) => $x->has('people', 1));
        $this->get('/sitemap.xml')->assertSee('/quem-faz/ze-teste');
        $this->assertSame('ze-teste-2', Person::create(['name' => 'Zé Teste', 'role' => 'x', 'headline' => 'x', 'bio' => 'x'])->slug);
    }
}
