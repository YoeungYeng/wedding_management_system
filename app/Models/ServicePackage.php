<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $name
 * @property string|null $khmer_name
 * @property string $category
 * @property string $provider_name
 * @property string $price_usd
 * @property string $price_khr
 * @property string|null $description
 * @property array<int, string>|null $features
 * @property string|null $contact_phone
 * @property bool $is_featured
 * @property bool $is_active
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'name',
    'khmer_name',
    'category',
    'provider_name',
    'price_usd',
    'price_khr',
    'description',
    'features',
    'contact_phone',
    'is_featured',
    'is_active',
])]
class ServicePackage extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_usd' => 'decimal:2',
            'price_khr' => 'decimal:0',
            'features' => 'array',
            'is_featured' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return HasMany<ServiceBooking, $this>
     */
    public function bookings(): HasMany
    {
        return $this->hasMany(ServiceBooking::class);
    }
}
