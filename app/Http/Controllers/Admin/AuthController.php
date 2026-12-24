<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccessLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function show()
    {
        return Auth::check() ? redirect()->route('admin.dashboard') : view('admin.login');
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email'], 'password' => ['required', 'string']]);

        // 5 erros por e-mail + IP travam por um minuto
        $key = 'login:' . Str::lower($data['email']) . '|' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            return back()->withInput($request->only('email'))->with('error', __('auth.throttle', ['seconds' => RateLimiter::availableIn($key)]));
        }

        if (! Auth::attempt($data, $request->boolean('remember'))) {
            RateLimiter::hit($key);
            AccessLog::record('falha', email: $data['email']);

            return back()->withInput($request->only('email'))->with('error', __('auth.failed'));
        }

        /** @var User $user */
        $user = Auth::user();
        if (! $user->active) {
            Auth::logout();
            AccessLog::record('bloqueado', $user);

            return back()->withInput($request->only('email'))->with('error', 'Seu acesso está bloqueado. Fale com um administrador.');
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();
        $user->update(['last_login_at' => now()]);
        AccessLog::record('entrada', $user);

        return redirect()->intended(route('admin.dashboard'));
    }

    public function logout(Request $request)
    {
        AccessLog::record('saida', $request->user());
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
