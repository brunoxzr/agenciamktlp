{{-- O mesmo conteúdo da página em HTML puro, pra quem (pessoa ou robô) não roda JavaScript. Usa os dados do Inertia: nunca diverge do site. --}}
@php($p = $page['props'])
<div class="site"><main class="wrap" style="padding-block:3rem">
@switch($page['component'])
    @case('Home')
        <h1>{{ $p['content']['hero_title'] }}</h1>
        <p>{{ $p['content']['hero_text'] }}</p>
        <p><a href="/orcamento">{{ $p['content']['hero_cta'] }}</a></p>
        <p>{{ $p['content']['proof_number'] }} {{ $p['content']['proof_text'] }}</p>
        <h2>{{ $p['content']['wall_title'] }}</h2>
        <ul>@foreach ($p['works'] as $w)<li>{{ $w['title'] }}</li>@endforeach</ul>
        <h2>{{ $p['content']['services_title'] }}</h2>
        <ul>@foreach ($p['services'] as $s)<li><a href="/orcamento?servico={{ $s['id'] }}">{{ $s['name'] }}</a>: {{ $s['summary'] }}</li>@endforeach</ul>
        @if (count($p['people']))
            <h2>{{ $p['content']['people_title'] }}</h2>
            <ul>@foreach ($p['people'] as $x)<li><a href="/quem-faz/{{ $x['slug'] }}">{{ $x['name'] }}</a>, {{ $x['role'] }}. {{ $x['headline'] }}</li>@endforeach</ul>
        @endif
        <h2>{{ $p['content']['faq_title'] }}</h2>
        @foreach ($p['faqs'] as $f)<h3>{{ $f['question'] }}</h3><p>{{ $f['answer'] }}</p>@endforeach
        @break
    @case('Person')
        <h1>{{ $p['person']['name'] }}</h1>
        <p>{{ $p['person']['role'] }}</p>
        <p>{{ $p['person']['headline'] }}</p>
        <p>{!! nl2br(e($p['person']['bio'])) !!}</p>
        <ul>@foreach ($p['person']['milestones'] ?? [] as $m)<li>{{ $m['year'] }}: {{ $m['title'] }}. {{ $m['text'] ?? '' }}</li>@endforeach</ul>
        @break
    @default
        <h1>{{ $seo['title'] }}</h1>
        <p>{{ $seo['description'] }}</p>
        <p>Pra usar esta página, ative o JavaScript ou <a href="https://wa.me/{{ $p['company']['whatsapp'] }}">chame no WhatsApp</a>.</p>
@endswitch
<p><a href="/">Agência LP</a>, {{ $p['company']['city'] }}. <a href="/orcamento">Pedir orçamento</a> <a href="/privacidade">Privacidade</a></p>
</main></div>
