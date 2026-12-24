<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    public const TYPES = ['cliente' => 'Cliente', 'criador' => 'Criador / influenciador'];
    public const STAGES = ['lead' => 'Contato novo', 'ativo' => 'Cliente ativo', 'recorrente' => 'Recorrente', 'inativo' => 'Inativo'];

    protected $fillable = ['name', 'business', 'phone', 'email', 'instagram', 'city', 'type', 'stage', 'about'];

    /** Só dígitos com DDI. Número brasileiro sem 55 (10 ou 11 dígitos) ganha o 55. */
    public static function normalizePhone(?string $phone): ?string
    {
        $digits = preg_replace('/\D/', '', (string) $phone);
        if ($digits === '') {
            return null;
        }

        return in_array(strlen($digits), [10, 11], true) ? '55' . $digits : $digits;
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function notes(): HasMany
    {
        return $this->hasMany(ClientNote::class);
    }
}
