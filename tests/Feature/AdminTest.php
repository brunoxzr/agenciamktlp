<?php

namespace Tests\Feature;

use App\Models\{Client, Event, Order, Person, Service, Setting, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(DatabaseSeeder::class);
        User::query()->delete();
        $this->admin = $this->user('admin');
    }

    private function user(string $role, bool $active = true): User
    {
        return User::forceCreate(['name' => $role, 'email' => uniqid() . '@lp.test', 'password' => bcrypt('senha-bem-longa'), 'role' => $role, 'active' => $active]);
    }

    private function comanda(): Order
    {
        return Order::create(['client_id' => Client::create(['name' => 'Loja'])->id, 'title' => 'Reel', 'status' => 'nova', 'source' => 'manual'])->refresh();
    }

    public function test_painel_exige_login(): void
    {
        foreach (['', '/comandas', '/agenda', '/clientes', '/site/textos', '/site/quem-faz', '/seguranca', '/configuracoes'] as $u) {
            $this->get('/admin' . $u)->assertRedirect('/admin/entrar');
        }
    }

    public function test_login_certo_errado_bloqueado_e_limite(): void
    {
        $this->post('/admin/entrar', ['email' => $this->admin->email, 'password' => 'senha-bem-longa'])->assertRedirect('/admin');
        $this->assertAuthenticatedAs($this->admin);
        $this->post('/admin/sair');
        $this->assertGuest();

        $off = $this->user('equipe', false);
        $this->post('/admin/entrar', ['email' => $off->email, 'password' => 'senha-bem-longa']);
        $this->assertGuest();

        for ($i = 0; $i < 5; $i++) {
            $this->post('/admin/entrar', ['email' => $this->admin->email, 'password' => 'errada']);
        }
        $this->post('/admin/entrar', ['email' => $this->admin->email, 'password' => 'senha-bem-longa']);
        $this->assertGuest();
    }

    public function test_todas_as_telas_abrem(): void
    {
        $o = $this->comanda();
        $this->actingAs($this->admin);
        foreach (['', '/comandas', "/comandas/{$o->id}", '/agenda', '/clientes', "/clientes/{$o->client_id}", '/site/textos', '/site/servicos', '/site/videos', '/site/duvidas', '/site/quem-faz', '/seguranca', '/configuracoes'] as $u) {
            $this->get('/admin' . $u)->assertOk();
        }
    }

    public function test_equipe_nao_mexe_em_acessos_nem_configuracoes(): void
    {
        $this->actingAs($this->user('equipe'));
        $this->get('/admin/comandas')->assertOk();
        $this->get('/admin/configuracoes')->assertForbidden();
        $this->get('/admin/configuracoes/comandas.csv')->assertForbidden();
        $this->post('/admin/seguranca/usuarios', [])->assertForbidden();
    }

    public function test_bloqueio_derruba_na_hora(): void
    {
        $u = $this->user('equipe');
        $this->actingAs($u)->get('/admin')->assertOk();
        $u->update(['active' => false]);
        $this->get('/admin')->assertRedirect();
        $this->assertGuest();
    }

    public function test_ultimo_admin_nao_se_rebaixa(): void
    {
        $this->actingAs($this->admin)->put("/admin/seguranca/usuarios/{$this->admin->id}", ['name' => 'x', 'email' => $this->admin->email, 'role' => 'equipe', 'active' => true])->assertSessionHas('error');
        $this->assertSame('admin', $this->admin->fresh()->role);
    }

    public function test_comanda_abre_anda_e_registra(): void
    {
        $this->actingAs($this->admin)->post('/admin/comandas', ['title' => 'Drone', 'status' => 'conversa', 'priority' => 'normal', 'value' => '350.50', 'client_name' => 'Padaria', 'client_phone' => '43999990000'])->assertSessionHasNoErrors();
        $o = Order::sole();
        $this->assertSame([35050, 'conversa'], [$o->value_cents, $o->status]);
        $antes = $o->logs()->count();
        $this->patch("/admin/comandas/{$o->id}/etapa", ['status' => 'producao']);
        $this->assertSame('producao', $o->fresh()->status);
        $this->assertGreaterThan($antes, $o->logs()->count());
        $this->patch("/admin/comandas/{$o->id}/etapa", ['status' => 'inventada'])->assertSessionHasErrors('status');
        $this->post("/admin/comandas/{$o->id}/tarefas", ['title' => 'Roteiro']);
        $t = $o->tasks()->sole();
        $this->patch("/admin/comandas/{$o->id}/tarefas/{$t->id}", ['done' => true]);
        $this->assertTrue((bool) $t->fresh()->done);
        $outra = $this->comanda();
        $this->delete("/admin/comandas/{$outra->id}/tarefas/{$t->id}")->assertNotFound();
    }

    public function test_agenda_usa_o_cliente_da_comanda(): void
    {
        $o = $this->comanda();
        $type = array_key_first(Event::TYPES);
        $this->actingAs($this->admin)->post('/admin/agenda', ['title' => 'Gravar', 'type' => $type, 'starts_at' => '2027-01-10 14:00', 'order_id' => $o->id])->assertSessionHasNoErrors();
        $this->assertSame($o->client_id, Event::sole()->client_id);
        $this->post('/admin/agenda', ['title' => 'x', 'type' => $type, 'starts_at' => '2027-01-10 14:00', 'ends_at' => '2027-01-10 13:00'])->assertSessionHasErrors('ends_at');
    }

    public function test_conteudo_publicado_aparece_no_site(): void
    {
        $textos = Setting::read('content');
        $this->actingAs($this->admin)->put('/admin/site/textos', [...$textos, 'hero_title' => 'Título novo'])->assertSessionHasNoErrors();
        $this->get('/')->assertInertia(fn ($p) => $p->where('content.hero_title', 'Título novo'));
        $this->put('/admin/site/textos', [...$textos, 'hero_title' => ''])->assertSessionHasErrors('hero_title');
        $this->delete('/admin/site/servicos/' . Service::first()->id);
        $this->assertSame(10, Service::count());
    }

    public function test_quem_faz_so_publica_com_foto(): void
    {
        $d = ['name' => 'Dona LP', 'role' => 'Fundadora', 'headline' => 'Oi', 'bio' => 'Eu', 'skills' => ['Direção'], 'milestones' => [['year' => '2024', 'title' => 'Começo', 'text' => null]], 'active' => true, 'order' => 1];
        $this->actingAs($this->admin)->post('/admin/site/quem-faz', $d)->assertSessionHasErrors('photo');
        $this->post('/admin/site/quem-faz', [...$d, 'active' => false])->assertSessionHasNoErrors();
        $this->assertSame('Começo', Person::sole()->milestones[0]['title']);
        $this->get('/quem-faz/dona-lp')->assertOk(); // prévia pra quem está logado
        $this->post('/admin/site/quem-faz', [...$d, 'photo' => 'javascript:alert(1)'])->assertSessionHasErrors('photo');
    }

    public function test_upload_aceita_imagem_e_recusa_script(): void
    {
        Storage::fake('public');
        $path = $this->actingAs($this->admin)->postJson('/admin/site/upload', ['file' => UploadedFile::fake()->image('foto.jpg', 300, 400)])->assertOk()->json('path');
        $this->assertStringStartsWith('/storage/site/', $path);
        $this->postJson('/admin/site/upload', ['file' => UploadedFile::fake()->createWithContent('x.php', '<?php echo 1;')])->assertStatus(422);
    }

    public function test_csv_sai_com_as_comandas(): void
    {
        $o = $this->comanda();
        $csv = $this->actingAs($this->admin)->get('/admin/configuracoes/comandas.csv')->assertOk()->streamedContent();
        $this->assertStringContainsString($o->code, $csv);
    }
}
