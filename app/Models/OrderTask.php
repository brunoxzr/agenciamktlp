<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrderTask extends Model
{
    protected $fillable = ['order_id', 'title', 'done'];
    protected $casts = ['done' => 'boolean'];
}
