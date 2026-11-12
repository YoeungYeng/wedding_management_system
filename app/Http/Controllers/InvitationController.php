<?php

namespace App\Http\Controllers;

use App\Models\Gallery;
use App\Models\Schedule;
use App\Models\Wedding;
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

        return Inertia::render('invitation', [
            'wedding' => $wedding,
            'schedules' => $schedules,
            'gallery' => $gallery,
        ]);
    }
}
