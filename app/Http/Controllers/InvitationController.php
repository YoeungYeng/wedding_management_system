<?php

namespace App\Http\Controllers;

use App\Models\Gallery;
use App\Models\Schedule;
use App\Models\Wedding;
use App\Models\WeddingTrack;
use Inertia\Inertia;
use Inertia\Response;

class InvitationController extends Controller
{
    /**
     * Display the public digital wedding invitation.
     */
    public function show(?string $slug = null): Response
    {
        if ($slug) {
            $wedding = Wedding::where('slug', $slug)->firstOrFail();
        } else {
            $wedding = Wedding::firstOrCreate(
                ['slug' => 'dara-and-sophea'],
                [
                    'groom_name' => 'សុខ ដារ៉ា (Sok Dara)',
                    'bride_name' => 'ជា សុភា (Chea Sophea)',
                    'wedding_date' => now()->addMonth()->format('Y-m-d'),
                    'location' => 'Phnom Penh Convention Hall',
                ]
            );
        }

        $schedules = Schedule::where('wedding_id', $wedding->id)
            ->orderBy('sort_order')
            ->orderBy('start_time')
            ->get();

        $gallery = Gallery::where('wedding_id', $wedding->id)
            ->where('is_approved', true)
            ->orderBy('sort_order')
            ->get();

        $hasTracks = WeddingTrack::where('wedding_id', $wedding->id)->exists();
        $defaultAudio = file_exists(public_path('audio/plengka.mp3'))
            ? '/audio/plengka.mp3'
            : '/audio/khmer-wedding-melody.m4a';

        $activeTrack = $hasTracks
            ? WeddingTrack::where('wedding_id', $wedding->id)
                ->where('is_active', true)
                ->latest()
                ->first(['id', 'title', 'artist', 'audio_path', 'autoplay', 'volume'])
            : [
                'id' => 0,
                'title' => 'ភ្លេងការប្រពៃណីខ្មែរ (Pleng Ka)',
                'artist' => 'Traditional Khmer Orchestra',
                'audio_path' => $defaultAudio,
                'autoplay' => true,
                'volume' => 55,
            ];

        return Inertia::render('invitation', [
            'wedding' => $wedding,
            'schedules' => $schedules,
            'gallery' => $gallery,
            'activeTrack' => $activeTrack,
        ]);
    }
}
