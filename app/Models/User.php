<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

#[Fillable(['name', 'email', 'password', 'role', 'active', 'last_login_at'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory;

    public const ROLES = ['admin' => 'Administrador', 'equipe' => 'Equipe'];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',
            'active' => 'boolean',
            'last_login_at' => 'datetime',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /** Único administrador ativo: não pode ser removido, bloqueado nem rebaixado. */
    public function isLastAdmin(): bool
    {
        return $this->isAdmin() && $this->active
            && static::where('role', 'admin')->where('active', true)->count() <= 1;
    }

    /** Derruba os acessos abertos (menos o informado) e invalida o "manter conectado". */
    public function endSessions(?string $except = null): void
    {
        DB::table('sessions')->where('user_id', $this->id)
            ->when($except, fn ($q) => $q->where('id', '!=', $except))->delete();
        $this->setRememberToken(Str::random(60));
        $this->save();
    }
}
