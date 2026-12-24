<?php

namespace Tests\Feature;

use App\Models\{Person, User};
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeoTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->seed(DatabaseSeeder::class);
    }

    private function graph(string $html): array
    {
        $this->assertSame(1, preg_match('#<script type="application/ld\+json">(.*?)</script>#s', $html, $m));

        $data = json_decode($m[1], true, flags: JSON_THROW_ON_ERROR);
        $this->assertSame('https://schema.org', $data['@context'] ?? null);

        return collect($data['@graph'])->keyBy('@type')->all();
    }

    public function test_cada_pagina_tem_titulo_descricao_e_canonical_proprios(): void
    {
        $titles = [];
        foreach (['/', '/orcamento', '/privacidade'] as $u) {
            $html = $this->get($u . '?utm_source=x')->assertOk()->assertDontSee('noindex')->getContent();
            preg_match('#<title[^>]*>(.*?)</title>#', $html, $t);
            preg_match('#name="description" content="(.*?)"#', $html, $d);
            $this->assertLessThanOrEqual(60, mb_strlen(html_entity_decode($t[1])), $t[1]);
            $this->assertGreaterThan(70, mb_strlen($d[1]));
            $this->assertLessThanOrEqual(160, mb_strlen(html_entity_decode($d[1])), $d[1]);
            $this->assertStringContainsString('rel="canonical" href="' . url($u) . '"', $html);
            $titles[] = $t[1];
        }
        $this->assertCount(3, array_unique($titles));
    }

    public function test_home_tem_dados_estruturados_e_texto_sem_javascript(): void
    {
        $html = $this->get('/')->getContent();
        $g = $this->graph($html);
        $this->assertSame('Assaí', $g['ProfessionalService']['address']['addressLocality']);
        $this->assertCount(11, $g['ProfessionalService']['hasOfferCatalog']['itemListElement']);
        $this->assertArrayNotHasKey('email', $g['ProfessionalService']); // vazio no painel não vai
        $this->assertCount(5, $g['FAQPage']['mainEntity']);
        $this->assertStringContainsString('<h3>E se eu for de outra cidade?</h3>', $html);
    }

    public function test_pagina_da_pessoa(): void
    {
        $p = Person::create(['name' => 'Zé Teste', 'role' => 'Editor', 'headline' => 'Oi', 'bio' => '<b>x</b>', 'photo' => '/storage/site/a.jpg', 'active' => true]);
        $html = $this->get('/quem-faz/ze-teste')->assertOk()->assertDontSee('<b>x</b>', false)->getContent();
        $this->assertSame(url('/storage/site/a.jpg'), $this->graph($html)['ProfilePage']['mainEntity']['image']);
        $p->update(['active' => false]);
        $this->actingAs(User::first())->get('/quem-faz/ze-teste')->assertSee('noindex');
    }

    public function test_robos_e_paginas_que_nao_devem_ser_indexadas(): void
    {
        $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: ' . url('/sitemap.xml'))->assertSee('Disallow: /admin');
        $this->assertNotFalse(simplexml_load_string($this->get('/sitemap.xml')->assertOk()->getContent()));
        $this->get('/nada')->assertNotFound()->assertSee('noindex');
        $this->get('/admin/entrar')->assertSee('noindex')->assertHeader('X-Robots-Tag');
    }
}
