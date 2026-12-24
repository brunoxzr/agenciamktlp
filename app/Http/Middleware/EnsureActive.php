<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/** Usuário bloqueado perde o acesso no próximo clique, mesmo já logado. `active:admin` exige administrador. */
class EnsureActive
{
    public function handle(Request $request, Closure $next, ?string $role = null): Response
    {
        if (! $request->user()->active) {
            Auth::logout();
            $request->session()->invalidate();

            return redirect()->route('admin.login')->with('error', 'Seu acesso está bloqueado. Fale com um administrador.');
        }
        abort_if($role === 'admin' && ! $request->user()->isAdmin(), 403);

        return $next($request);
    }
}
