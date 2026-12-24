<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\Person;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Work;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function home(): Response
    {
        $content = Setting::read('content');
        $services = Service::where('active', true)->orderBy('order')->get(['id', 'name', 'track', 'summary', 'includes']);
        $faqs = Faq::where('active', true)->orderBy('order')->get(['id', 'question', 'answer']);

        return Inertia::render('Home', [
            'content' => $content,
            'services' => $services,
            'works' => Work::where('active', true)->orderBy('order')->get(['id', 'title', 'caption', 'video', 'poster', 'url']),
            'faqs' => $faqs,
            'people' => Person::where('active', true)->orderBy('order')->get(['id', 'name', 'slug', 'role', 'photo', 'headline']),
        ])->withViewData(['seo' => [
            'title' => $content['seo_title'],
            'description' => $content['seo_description'],
            'jsonld' => $this->jsonLd($services, $faqs),
        ]]);
    }

    /** Página de quem faz a LP. Não publicada, só a equipe logada vê (prévia). */
    public function person(string $slug): Response
    {
        $person = Person::where('slug', $slug)->firstOrFail();
        abort_unless($person->active || auth()->check(), 404);

        return Inertia::render('Person', [
            'person' => $person,
            'works' => Work::where('active', true)->orderBy('order')->get(['id', 'title', 'caption', 'video', 'poster', 'url']),
        ])->withViewData(['seo' => [
            'title' => "{$person->name}, {$person->role} | Agência LP",
            'description' => $person->headline,
            'image' => $person->photo,
            'noindex' => ! $person->active,
            'jsonld' => [
                [
                    '@type' => 'ProfilePage',
                    'url' => url("/quem-faz/{$person->slug}"),
                    'mainEntity' => array_filter([
                        '@type' => 'Person',
                        'name' => $person->name,
                        'jobTitle' => $person->role,
                        'description' => $person->headline,
                        'image' => $person->photo ? url($person->photo) : null,
                        'knowsAbout' => $person->skills,
                        'sameAs' => $person->instagram ? ['https://www.instagram.com/' . ltrim($person->instagram, '@')] : null,
                        'worksFor' => ['@id' => url('/') . '#agencia'],
                    ]),
                ],
                $this->agency(),
                ['@type' => 'BreadcrumbList', 'itemListElement' => [
                    ['@type' => 'ListItem', 'position' => 1, 'name' => 'Agência LP', 'item' => url('/')],
                    ['@type' => 'ListItem', 'position' => 2, 'name' => $person->name],
                ]],
            ],
        ]]);
    }

    public function privacy(): Response
    {
        return Inertia::render('Privacy')->withViewData(['seo' => [
            'title' => 'Privacidade | Agência LP',
            'description' => 'O que a Agência LP faz com os dados do formulário, quem vê e como pedir pra corrigir ou apagar.',
        ]]);
    }

    public function sitemap()
    {
        $home = collect([Setting::max('updated_at'), Service::max('updated_at'), Work::max('updated_at'), Faq::max('updated_at'), Person::max('updated_at')])->filter()->max();
        $pages = collect([['/', $home], ['/orcamento', null], ['/privacidade', null]])
            ->merge(Person::where('active', true)->get(['slug', 'updated_at'])->map(fn ($p) => ["/quem-faz/{$p->slug}", $p->updated_at]));
        $urls = $pages->map(fn ($p) => '<url><loc>' . e(url($p[0])) . '</loc>' . ($p[1] ? '<lastmod>' . Carbon::parse($p[1])->toAtomString() . '</lastmod>' : '') . '</url>')->implode('');

        return response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . $urls . '</urlset>', 200, ['Content-Type' => 'application/xml']);
    }

    /** Dinâmico porque o endereço do sitemap precisa ser completo, com o domínio. */
    public function robots()
    {
        return response("User-agent: *\nDisallow: /admin\n\nSitemap: " . url('/sitemap.xml') . "\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    /** A agência pro Google: só entra o que está preenchido no painel. */
    private function agency(): array
    {
        $company = Setting::read('company');

        return array_filter([
            '@type' => 'ProfessionalService',
            '@id' => url('/') . '#agencia',
            'name' => 'Agência LP',
            'alternateName' => $company['name'],
            'url' => url('/'),
            'logo' => url('/images/icon-192.png'),
            'image' => url('/images/og.jpg'),
            'description' => Setting::read('content')['seo_description'],
            'telephone' => '+' . $company['whatsapp'],
            'email' => $company['email'],
            'taxID' => $company['document'],
            'sameAs' => $company['instagram'] ? ['https://www.instagram.com/' . ltrim($company['instagram'], '@')] : null,
            'address' => ['@type' => 'PostalAddress', 'addressLocality' => trim(explode(',', $company['city'])[0]), 'addressRegion' => 'PR', 'addressCountry' => 'BR'],
            'areaServed' => array_map(fn ($c) => ['@type' => 'City', 'name' => $c], $company['region']),
        ]);
    }

    private function jsonLd($services, $faqs): array
    {
        return array_values(array_filter([
            [...$this->agency(), 'hasOfferCatalog' => ['@type' => 'OfferCatalog', 'name' => 'Serviços', 'itemListElement' => $services->map(fn ($s) => [
                '@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $s->name, 'description' => $s->summary],
            ])->all()]],
            ['@type' => 'WebSite', 'name' => 'Agência LP', 'url' => url('/'), 'inLanguage' => 'pt-BR', 'publisher' => ['@id' => url('/') . '#agencia']],
            $faqs->isEmpty() ? null : [
                '@type' => 'FAQPage',
                'mainEntity' => $faqs->map(fn ($f) => ['@type' => 'Question', 'name' => $f->question, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f->answer]])->all(),
            ],
        ]));
    }
}
