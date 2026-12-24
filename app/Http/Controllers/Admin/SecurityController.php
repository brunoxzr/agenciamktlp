<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AccessLog;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

/** Acesso e segurança: a própria senha e sessões (todos) + usuários e registro (administrador). */
class SecurityController extends Controller
{
    public function index(Request $request): Response
    {
        $me = $request->user();

        return Inertia::render('Admin/Security', [
            'sessions' => DB::table('sessions')->where('user_id', $me->id)->orderByDesc('last_activity')->get()->map(fn ($s) => [
                'ip' => $s->ip_address,
                'agent' => $s->user_agent,
                'last' => date('c', $s->last_activity),
                'current' => $s->id === $request->session()->getId(),
            ]),
            'users' => $me->isAdmin() ? User::orderBy('name')->get(['id', 'name', 'email', 'role', 'active', 'last_login_at']) : null,
            'logs' => $me->isAdmin() ? AccessLog::with('user:id,name')->latest('id')->limit(40)->get() : null,
            'roles' => User::ROLES,
        ]);
    }

    public function password(Request $request)
    {
        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', 'confirmed', $this->passwordRule()],
        ]);
        $user = $request->user();
        $user->password = $data['password'];
        $user->endSessions($request->session()->getId());
        AccessLog::record('senha', $user);

        return back()->with('success', 'Senha trocada. Os outros aparelhos foram desconectados.');
    }

    public function endSessions(Request $request)
    {
        $request->validate(['current_password' => ['required', 'current_password']]);
        $request->user()->endSessions($request->session()->getId());

        return back()->with('success', 'Só este aparelho continua conectado.');
    }

    public function storeUser(Request $request)
    {
        User::create($this->userData($request));

        return back()->with('success', 'Usuário criado.');
    }

    public function updateUser(Request $request, User $user)
    {
        $data = $this->userData($request, $user);
        if ($user->isLastAdmin() && ($data['role'] !== 'admin' || ! $data['active'])) {
            return back()->with('error', 'Este é o único administrador ativo. Crie outro antes de mudar.');
        }
        $user->update($data);

        // senha nova ou bloqueio derrubam quem estiver usando a conta
        if ((isset($data['password']) || ! $user->active) && ! $user->is($request->user())) {
            $user->endSessions();
        }

        return back()->with('success', 'Usuário atualizado.');
    }

    public function destroyUser(Request $request, User $user)
    {
        if ($user->is($request->user())) {
            return back()->with('error', 'Você não pode remover a própria conta.');
        }
        $user->endSessions();
        $user->delete();

        return back()->with('success', 'Usuário removido.');
    }

    private function userData(Request $request, ?User $user = null): array
    {
        return array_filter($request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', Rule::unique('users')->ignore($user)],
            'role' => ['required', Rule::in(array_keys(User::ROLES))],
            'active' => ['required', 'boolean'],
            'password' => [$user ? 'nullable' : 'required', $this->passwordRule()],
        ]), fn ($v) => $v !== null);
    }

    private function passwordRule(): Password
    {
        return Password::min(10);
    }
}
