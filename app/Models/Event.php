<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Event extends Model
{
    public const TYPES = ['gravacao' => 'Gravação', 'evento' => 'Cobertura de evento', 'reuniao' => 'Reunião', 'publicacao' => 'Publicação', 'outro' => 'Outro'];

    protected $fillable = ['title', 'type', 'starts_at', 'ends_at', 'place', 'order_id', 'client_id', 'user_id', 'notes', 'done'];
    // sem fuso no texto: o painel mostra e edita sempre no horário da agência
    protected $casts = ['starts_at' => 'datetime:Y-m-d\TH:i', 'ends_at' => 'datetime:Y-m-d\TH:i', 'done' => 'boolean'];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
