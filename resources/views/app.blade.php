@php
    $seo = array_replace(['title' => 'Agência LP', 'description' => '', 'jsonld' => null, 'image' => null, 'noindex' => false], $seo ?? []);
    $isAdmin = request()->is('admin*');
    $hidden = $isAdmin || $seo['noindex'] || $page['component'] === 'Error';
    // montado aqui dentro: solto no HTML, o Blade confunde "@context" com uma diretiva dele
    $jsonld = $seo['jsonld'] ? json_encode(['@context' => 'https://schema.org', '@graph' => $seo['jsonld']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) : null;
@endphp
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title inertia>{{ $seo['title'] }}</title>
    @if ($hidden)
        <meta name="robots" content="noindex, nofollow">
    @else
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
        <meta name="description" content="{{ $seo['description'] }}">
        <link rel="canonical" href="{{ url()->current() }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Agência LP">
        <meta property="og:title" content="{{ $seo['title'] }}">
        <meta property="og:description" content="{{ $seo['description'] }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:image" content="{{ url($seo['image'] ?: '/images/og.jpg') }}">
        @if (! $seo['image'])
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
        @endif
        <meta property="og:image:alt" content="{{ $seo['image'] ? $seo['title'] : 'Logo da Agência LP' }}">
        <meta property="og:locale" content="pt_BR">
        <meta name="twitter:card" content="summary_large_image">
        @if ($jsonld)
            <script type="application/ld+json">{!! $jsonld !!}</script>
        @endif
    @endif
    <link rel="icon" type="image/svg+xml" href="/images/icon.svg">
    <link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png">
    <link rel="apple-touch-icon" href="/images/icon-192.png">
    <meta name="theme-color" content="{{ $isAdmin ? '#1f1f21' : '#ffffff' }}">
    @unless ($isAdmin || app()->runningUnitTests() || Illuminate\Support\Facades\Vite::isRunningHot())
        <link rel="preload" as="font" type="font/woff2" crossorigin href="{{ Illuminate\Support\Facades\Vite::asset('node_modules/@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2') }}">
    @endunless
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body>
    @inertia
    @unless ($isAdmin)
        <noscript>@include('seo.texto')</noscript>
    @endunless
</body>
</html>
