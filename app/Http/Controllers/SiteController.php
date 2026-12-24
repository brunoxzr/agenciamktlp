<?php

namespace App\Http\Controllers;

use App\Models\Faq;
use App\Models\Person;
use App\Models\Service;
use App\Models\Setting;
use App\Models\Work;
use Inertia\Inertia;
use Inertia\Response;

class SiteController extends Controller
{
    public function home(): Response
    {
        $content = Setting::read('content');
        $faqs = Faq::where('active', true)->orderBy('order')->get(['id', 'question', 'answer']);

        return Inertia::render('Home', [
            'content' => $content,
            'services' => Service::where('active', true)->orderBy('order')->get(['id', 'name', 'track', 'summary', 'includes']),
            'works' => Work::where('active', true)->orderBy('order')->get(['id', 'title', 'caption', 'video', 'poster', 'url']),
            'faqs' => $faqs,
            'people' => Person::where('active', true)->orderBy('order')->get(['id', 'name', 'slug', 'role', 'photo', 'headline']),
        ])->withViewData(['seo' => [
            'title' => $content['seo_title'],
            'description' => $content['seo_description'],
            'jsonld' => $this->jsonLd($content, $faqs),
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
        ]]);
    }

    public function privacy(): Response
    {
        return Inertia::render('Privacy')->withViewData(['seo' => ['title' => 'Privacidade | Agência LP']]);
    }

    public function sitemap()
    {
        $urls = collect(['/', '/orcamento', '/privacidade'])->merge(Person::where('active', true)->pluck('slug')->map(fn ($s) => "/quem-faz/{$s}"))->map(fn ($p) => '<url><loc>' . e(url($p)) . '</loc></url>')->implode('');

        return response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . $urls . '</urlset>', 200, ['Content-Type' => 'application/xml']);
    }

    private function jsonLd(array $content, $faqs): array
    {
        $company = Setting::read('company');

        return [
            array_filter([
                '@type' => 'ProfessionalService',
                'name' => $company['name'],
                'url' => url('/'),
                'image' => url('/images/og.jpg'),
                'description' => $content['seo_description'],
                'telephone' => '+' . $company['whatsapp'],
                'email' => $company['email'],
                'address' => ['@type' => 'PostalAddress', 'addressLocality' => 'Assaí', 'addressRegion' => 'PR', 'addressCountry' => 'BR'],
                'areaServed' => $company['region'],
            ]),
            [
                '@type' => 'FAQPage',
                'mainEntity' => $faqs->map(fn ($f) => ['@type' => 'Question', 'name' => $f->question, 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $f->answer]])->all(),
            ],
        ];
    }
}
