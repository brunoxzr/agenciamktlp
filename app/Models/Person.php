<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Person extends Model
{
    protected $fillable = ['name', 'role', 'photo', 'headline', 'bio', 'instagram', 'skills', 'milestones', 'active', 'order'];
    protected $casts = ['skills' => 'array', 'milestones' => 'array', 'active' => 'boolean'];

    protected static function booted(): void
    {
        // endereço nasce do nome e não muda depois: link compartilhado continua valendo
        static::creating(function (Person $p) {
            $base = Str::slug($p->name) ?: 'pessoa';
            for ($slug = $base, $i = 2; static::where('slug', $slug)->exists(); $i++) {
                $slug = "{$base}-{$i}";
            }
            $p->slug = $slug;
        });
    }
}
