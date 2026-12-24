<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrderLog extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = ['order_id', 'user_id', 'text'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
