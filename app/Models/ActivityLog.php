<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;

/**
 * @property int $id
 * @property int|null $wedding_id
 * @property int|null $user_id
 * @property string $module
 * @property string $action
 * @property string $description
 * @property array<string, mixed>|null $meta
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'wedding_id',
    'user_id',
    'module',
    'action',
    'description',
    'meta',
])]
class ActivityLog extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'meta' => 'array',
        ];
    }

    /**
     * Record a system activity log entry for the active wedding and user.
     *
     * @param  array<string, mixed>  $meta
     */
    public static function record(
        string $module,
        string $action,
        string $description,
        ?int $weddingId = null,
        array $meta = [],
    ): void {
        static::create([
            'wedding_id' => $weddingId ?? Wedding::current()->id,
            'user_id' => Auth::id(),
            'module' => $module,
            'action' => $action,
            'description' => $description,
            'meta' => $meta !== [] ? $meta : null,
        ]);
    }

    /**
     * @return BelongsTo<Wedding, $this>
     */
    public function wedding(): BelongsTo
    {
        return $this->belongsTo(Wedding::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
