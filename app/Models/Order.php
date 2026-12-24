<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Comanda de serviço: nasce no formulário do site ou é aberta à mão no painel. */
class Order extends Model
{
    public const STATUSES = [
        'nova' => 'Nova',
        'conversa' => 'Em conversa',
        'proposta' => 'Proposta enviada',
        'producao' => 'Em produção',
        'revisao' => 'Em revisão',
        'entregue' => 'Entregue',
        'cancelada' => 'Cancelada',
    ];
    public const CLOSED = ['entregue', 'cancelada'];
    public const PRIORITIES = ['baixa' => 'Baixa', 'normal' => 'Normal', 'alta' => 'Alta'];

    protected $fillable = [
        'client_id', 'user_id', 'title', 'service', 'status', 'priority', 'source',
        'value_cents', 'due_at', 'answers', 'recommendation', 'notes', 'delivered_at',
    ];
    protected $casts = ['answers' => 'array', 'due_at' => 'date:Y-m-d', 'delivered_at' => 'datetime', 'value_cents' => 'integer'];
    protected $appends = ['code'];

    public function getCodeAttribute(): string
    {
        return 'LP-' . str_pad((string) $this->id, 4, '0', STR_PAD_LEFT);
    }

    public function scopeOpen(Builder $q): void
    {
        $q->whereNotIn('status', self::CLOSED);
    }

    /** Muda a etapa, guarda a data de entrega e registra no histórico. */
    public function moveTo(string $status): void
    {
        if ($status === $this->status) {
            return;
        }
        $from = self::STATUSES[$this->status];
        $this->update(['status' => $status, 'delivered_at' => $status === 'entregue' ? now() : null]);
        $this->log("Etapa: {$from} → " . self::STATUSES[$status]);

        // primeiro serviço em produção transforma o contato em cliente
        if (in_array($status, ['producao', 'entregue'], true) && $this->client->stage === 'lead') {
            $this->client->update(['stage' => 'ativo']);
        }
    }

    public function log(string $text): void
    {
        $this->logs()->create(['user_id' => auth()->id(), 'text' => mb_substr($text, 0, 250)]);
    }

    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(OrderTask::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(OrderLog::class);
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }
}
