<?php

namespace App\Models;

use App\Support\SiteDefaults;
use Illuminate\Database\Eloquent\Model;

/** Chave → JSON. `content` = textos do site, `company` = dados da agência. */
class Setting extends Model
{
    protected $primaryKey = 'key';
    protected $keyType = 'string';
    public $incrementing = false;
    protected $fillable = ['key', 'value'];
    protected $casts = ['value' => 'array'];

    /** Valores salvos por cima dos padrões: campo novo no código nunca quebra o site. */
    public static function read(string $key): array
    {
        return array_replace(SiteDefaults::for($key), static::find($key)?->value ?? []);
    }

    public static function write(string $key, array $value): void
    {
        static::updateOrCreate(['key' => $key], ['value' => array_replace(static::read($key), $value)]);
    }
}
