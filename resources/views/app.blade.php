@php
    $seo = array_replace(['title' => 'Agência LP', 'description' => '', 'jsonld' => null, 'image' => null], $seo ?? []);
    $isAdmin = request()->is('admin*');
@endphp
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title inertia>{{ $seo['title'] }}</title>
    @if ($isAdmin)
        <meta name="robots" content="noindex, nofollow">
    @else
        <meta name="description" content="{{ $seo['description'] }}">
        <link rel="canonical" href="{{ url()->current() }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Agência LP">
        <meta property="og:title" content="{{ $seo['title'] }}">
        <meta property="og:description" content="{{ $seo['description'] }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:image" content="{{ url($seo['image'] ?: '/images/og.jpg') }}">
        <meta property="og:locale" content="pt_BR">
        <meta name="twitter:card" content="summary_large_image">
        @if ($seo['jsonld'])
            <script type="application/ld+json">{!! json_encode(['@context' => 'https://schema.org', '@graph' => $seo['jsonld']], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG) !!}</script>
        @endif
    @endif
    <link rel="icon" type="image/svg+xml" href="/images/icon.svg">
    <link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png">
    <link rel="apple-touch-icon" href="/images/icon-192.png">
    <meta name="theme-color" content="{{ $isAdmin ? '#1f1f21' : '#ffffff' }}">
    @viteReactRefresh
    @vite(['resources/css/app.css', 'resources/js/app.tsx'])
    @inertiaHead
</head>
<body>
    @inertia
    @unless ($isAdmin)
        <noscript><p style="padding:2rem">{{ $seo['description'] }} Ative o JavaScript para ver o site completo.</p></noscript>
    @endunless
</body>
</html>
