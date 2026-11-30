<?php

namespace App\Models;

use Database\Factories\WeddingTrackFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $wedding_id
 * @property string $title
 * @property string|null $artist
 * @property string $audio_path
 * @property bool $is_active
 * @property bool $autoplay
 * @property int $volume
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'wedding_id',
    'title',
    'artist',
    'audio_path',
    'is_active',
    'autoplay',
    'volume',
])]
class WeddingTrack extends Model
{
    /** @use HasFactory<WeddingTrackFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'autoplay' => 'boolean',
            'volume' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Wedding, $this>
     */
    public function wedding(): BelongsTo
    {
        return $this->belongsTo(Wedding::class);
    }
}
