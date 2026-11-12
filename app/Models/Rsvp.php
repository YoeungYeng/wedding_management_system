<?php

namespace App\Models;

use Database\Factories\RsvpFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $guest_id
 * @property string $attendance_status
 * @property int $guest_count
 * @property string|null $wishes
 * @property Carbon $response_date
 * @property string|null $ip_address
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'guest_id',
    'attendance_status',
    'guest_count',
    'wishes',
    'response_date',
    'ip_address',
])]
class Rsvp extends Model
{
    /** @use HasFactory<RsvpFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'guest_count' => 'integer',
            'response_date' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        // Keep guests.status and rsvps.attendance_status synchronized (SRS Requirement)
        static::saved(function (Rsvp $rsvp) {
            $rsvp->guest()->update([
                'status' => $rsvp->attendance_status,
            ]);
        });
    }

    /**
     * @return BelongsTo<Guest, $this>
     */
    public function guest(): BelongsTo
    {
        return $this->belongsTo(Guest::class);
    }
}
