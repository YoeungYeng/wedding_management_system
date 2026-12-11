<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $wedding_id
 * @property int $service_package_id
 * @property Carbon $booking_date
 * @property string $status
 * @property string $agreed_price_usd
 * @property string $agreed_price_khr
 * @property string|null $notes
 * @property int|null $booked_by
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'wedding_id',
    'service_package_id',
    'booking_date',
    'status',
    'agreed_price_usd',
    'agreed_price_khr',
    'notes',
    'booked_by',
])]
class ServiceBooking extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'booking_date' => 'date:Y-m-d',
            'agreed_price_usd' => 'decimal:2',
            'agreed_price_khr' => 'decimal:0',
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
     * @return BelongsTo<ServicePackage, $this>
     */
    public function servicePackage(): BelongsTo
    {
        return $this->belongsTo(ServicePackage::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function booker(): BelongsTo
    {
        return $this->belongsTo(User::class, 'booked_by');
    }
}
