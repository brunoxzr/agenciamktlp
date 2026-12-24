<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Service extends Model
{
    public const TRACKS = ['captacao' => 'Captação', 'edicao' => 'Edição', 'divulgacao' => 'Divulgação'];

    protected $fillable = ['name', 'track', 'summary', 'includes', 'active', 'order'];
    protected $casts = ['includes' => 'array', 'active' => 'boolean'];
}
