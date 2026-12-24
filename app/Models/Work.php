<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Work extends Model
{
    protected $fillable = ['title', 'caption', 'video', 'poster', 'url', 'active', 'order'];
    protected $casts = ['active' => 'boolean'];
}
