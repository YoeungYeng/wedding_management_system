<?php

namespace App\Models;

use Database\Factories\GiftFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $wedding_id
 * @property int|null $guest_id
 * @property string|null $donor_name
 * @property float $amount
 * @property string $currency
 * @property Carbon $received_at
 * @property string|null $notes
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'wedding_id',
    'guest_id',
    'donor_name',
    'amount',
    'currency',
    'received_at',
    'notes',
])]
class Gift extends Model
{
    /** @use HasFactory<GiftFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'received_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<Wedding, $this>
     */
    public function wedding(): BelongsTo
    {
        return $this->belongsTo(Wedding::class);
    }

    /**
     * @return BelongsTo<Guest, $this>
     */
    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class);
    }

    /**
     * Resolves display donor name whether from linked guest or custom donor name.
     */
    public function getResolvedDonorNameAttribute(): string
    {
        return $this->guest instanceof Guest ? $this->guest->full_name : ($this->donor_name ?? 'Anonymous');
    }
}
