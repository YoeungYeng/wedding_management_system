<?php

namespace Database\Factories;

use App\Models\Wedding;
use App\Models\WeddingTrack;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<WeddingTrack>
 */
class WeddingTrackFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'wedding_id' => Wedding::factory(),
            'title' => $this->faker->sentence(3),
            'artist' => $this->faker->name(),
            'audio_path' => '/audio/khmer-wedding-melody.m4a',
            'is_active' => false,
            'autoplay' => true,
            'volume' => 55,
        ];
    }
}
