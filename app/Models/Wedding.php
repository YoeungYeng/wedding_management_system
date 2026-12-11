<?php

namespace App\Models;

use Database\Factories\WeddingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasManyThrough;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int|null $user_id
 * @property string $groom_name
 * @property string $bride_name
 * @property Carbon $wedding_date
 * @property string $location
 * @property string|null $venue_address
 * @property string|null $venue_map_url
 * @property string|null $story
 * @property string $slug
 * @property string|null $banner_image
 * @property string $budget_usd
 * @property string $budget_khr
 * @property string|null $contact_phone
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'user_id',
    'groom_name',
    'bride_name',
    'wedding_date',
    'location',
    'venue_address',
    'venue_map_url',
    'story',
    'slug',
    'banner_image',
    'budget_usd',
    'budget_khr',
    'contact_phone',
])]
class Wedding extends Model
{
    /** @use HasFactory<WeddingFactory> */
    use HasFactory;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'wedding_date' => 'date:Y-m-d',
            'budget_usd' => 'decimal:2',
            'budget_khr' => 'decimal:0',
        ];
    }

    /**
     * Get or create the active wedding record.
     */
    public static function current(): self
    {
        return static::firstOrCreate(
            ['slug' => 'dara-and-sophea'],
            [
                'groom_name' => 'សុខ ដារ៉ា (Sok Dara)',
                'bride_name' => 'ជា សុភា (Chea Sophea)',
                'wedding_date' => now()->addMonth()->format('Y-m-d'),
                'location' => 'The Premier Centre Sen Sok',
            ]
        );
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return HasMany<Guest, $this>
     */
    public function guests(): HasMany
    {
        return $this->hasMany(Guest::class);
    }

    /**
     * @return HasMany<Gift, $this>
     */
    public function gifts(): HasMany
    {
        return $this->hasMany(Gift::class);
    }

    /**
     * @return HasMany<Expense, $this>
     */
    public function expenses(): HasMany
    {
        return $this->hasMany(Expense::class);
    }

    /**
     * @return HasMany<Schedule, $this>
     */
    public function schedules(): HasMany
    {
        return $this->hasMany(Schedule::class)->orderBy('start_time');
    }

    /**
     * @return HasMany<WeddingChecklist, $this>
     */
    public function checklists(): HasMany
    {
        return $this->hasMany(WeddingChecklist::class)->orderBy('is_completed')->orderBy('due_date');
    }

    /**
     * @return HasMany<ServiceBooking, $this>
     */
    public function serviceBookings(): HasMany
    {
        return $this->hasMany(ServiceBooking::class)->latest('booking_date');
    }

    /**
     * @return HasMany<ActivityLog, $this>
     */
    public function activityLogs(): HasMany
    {
        return $this->hasMany(ActivityLog::class)->latest();
    }

    /**
     * @return HasMany<Gallery, $this>
     */
    public function galleries(): HasMany
    {
        return $this->hasMany(Gallery::class)->orderBy('sort_order');
    }

    /**
     * @return HasMany<WeddingTrack, $this>
     */
    public function musicTracks(): HasMany
    {
        return $this->hasMany(WeddingTrack::class)->latest();
    }

    /**
     * @return HasOne<WeddingTrack, $this>
     */
    public function activeMusicTrack(): HasOne
    {
        return $this->hasOne(WeddingTrack::class)->where('is_active', true)->latestOfMany();
    }

    /**
     * @return HasManyThrough<Rsvp, Guest, $this>
     */
    public function rsvps(): HasManyThrough
    {
        return $this->hasManyThrough(Rsvp::class, Guest::class);
    }

    /**
     * Couple display title.
     */
    public function getCoupleTitleAttribute(): string
    {
        return "{$this->groom_name} & {$this->bride_name}";
    }
}
