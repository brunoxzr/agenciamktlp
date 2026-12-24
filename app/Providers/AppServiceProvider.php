<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // um endereço só pro Google: www, IP ou http caem sempre no domínio do APP_URL
        if ($this->app->isProduction()) {
            URL::forceRootUrl(config('app.url'));
            URL::forceScheme(parse_url(config('app.url'), PHP_URL_SCHEME) ?: 'https');
        }
        RateLimiter::for('formulario', fn (Request $r) => [Limit::perMinute(5)->by($r->ip()), Limit::perDay(40)->by($r->ip())]);
    }
}
