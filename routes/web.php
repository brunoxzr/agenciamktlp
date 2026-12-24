<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\ClientController;
use App\Http\Controllers\Admin\ContentController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EventController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\SecurityController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\QuoteController;
use App\Http\Controllers\SiteController;
use Illuminate\Support\Facades\Route;

// Site
Route::get('/', [SiteController::class, 'home'])->name('home');
Route::get('/quem-faz/{slug}', [SiteController::class, 'person']);
Route::get('/privacidade', [SiteController::class, 'privacy']);
Route::get('/robots.txt', [SiteController::class, 'robots']);
Route::get('/sitemap.xml', [SiteController::class, 'sitemap']);
Route::get('/orcamento', [QuoteController::class, 'show'])->name('quote');
Route::middleware('throttle:formulario')->group(function () {
    Route::post('/orcamento', [QuoteController::class, 'store']);
    Route::post('/criadores', [QuoteController::class, 'storeCreator']);
});

// Painel
Route::get('/admin/entrar', [AuthController::class, 'show'])->name('admin.login');
Route::post('/admin/entrar', [AuthController::class, 'login'])->middleware('throttle:30,1');

Route::prefix('admin')->middleware(['auth', 'active'])->group(function () {
    Route::post('sair', [AuthController::class, 'logout']);
    Route::get('/', DashboardController::class)->name('admin.dashboard');

    Route::controller(OrderController::class)->prefix('comandas')->scopeBindings()->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::get('{order}', 'show');
        Route::put('{order}', 'update');
        Route::patch('{order}/etapa', 'move');
        Route::delete('{order}', 'destroy');
        Route::post('{order}/tarefas', 'storeTask');
        Route::patch('{order}/tarefas/{task}', 'updateTask');
        Route::delete('{order}/tarefas/{task}', 'destroyTask');
    });

    Route::controller(EventController::class)->prefix('agenda')->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::put('{event}', 'update');
        Route::delete('{event}', 'destroy');
    });

    Route::controller(ClientController::class)->prefix('clientes')->scopeBindings()->group(function () {
        Route::get('/', 'index');
        Route::post('/', 'store');
        Route::get('{client}', 'show');
        Route::put('{client}', 'update');
        Route::delete('{client}', 'destroy');
        Route::post('{client}/notas', 'storeNote');
        Route::delete('{client}/notas/{note}', 'destroyNote');
    });

    Route::controller(ContentController::class)->prefix('site')->group(function () {
        Route::get('textos', 'texts');
        Route::put('textos', 'saveTexts');
        Route::post('upload', 'upload');
        Route::get('{kind}', 'index')->whereIn('kind', ['servicos', 'videos', 'duvidas', 'quem-faz']);
        Route::post('{kind}', 'store')->whereIn('kind', ['servicos', 'videos', 'duvidas', 'quem-faz']);
        Route::put('{kind}/{id}', 'update')->whereIn('kind', ['servicos', 'videos', 'duvidas', 'quem-faz'])->whereNumber('id');
        Route::delete('{kind}/{id}', 'destroy')->whereIn('kind', ['servicos', 'videos', 'duvidas', 'quem-faz'])->whereNumber('id');
    });

    Route::controller(SecurityController::class)->prefix('seguranca')->group(function () {
        Route::get('/', 'index');
        Route::put('senha', 'password');
        Route::delete('sessoes', 'endSessions');
        Route::middleware('active:admin')->group(function () {
            Route::post('usuarios', 'storeUser');
            Route::put('usuarios/{user}', 'updateUser');
            Route::delete('usuarios/{user}', 'destroyUser');
        });
    });

    Route::middleware('active:admin')->group(function () {
        Route::get('configuracoes', [SettingController::class, 'index']);
        Route::put('configuracoes', [SettingController::class, 'update']);
        Route::get('configuracoes/comandas.csv', [SettingController::class, 'export']);
    });
});
