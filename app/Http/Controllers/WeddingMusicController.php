<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreWeddingTrackRequest;
use App\Http\Requests\UpdateWeddingTrackRequest;
use App\Models\Wedding;
use App\Models\WeddingTrack;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WeddingMusicController extends Controller
{
    /**
     * Display the wedding music customization table.
     */
    public function index(): Response
    {
        $wedding = Wedding::current();

        if (! $wedding->musicTracks()->exists()) {
            if (file_exists(public_path('audio/plengka.mp3'))) {
                WeddingTrack::create([
                    'wedding_id' => $wedding->id,
                    'title' => 'ភ្លេងការប្រពៃណីខ្មែរ (Pleng Ka)',
                    'artist' => 'Traditional Khmer Orchestra',
                    'audio_path' => '/audio/plengka.mp3',
                    'is_active' => true,
                    'autoplay' => true,
                    'volume' => 55,
                ]);
            }

            WeddingTrack::create([
                'wedding_id' => $wedding->id,
                'title' => 'ភ្លេងមեղមប្រពៃណីខ្មែរ (Instrumental Melody)',
                'artist' => 'Default Ceremony Synth',
                'audio_path' => '/audio/khmer-wedding-melody.m4a',
                'is_active' => ! file_exists(public_path('audio/plengka.mp3')),
                'autoplay' => true,
                'volume' => 55,
            ]);
        }

        $tracks = WeddingTrack::where('wedding_id', $wedding->id)
            ->orderByDesc('is_active')
            ->latest()
            ->get();

        return Inertia::render('music/index', [
            'wedding' => $wedding,
            'tracks' => $tracks,
        ]);
    }

    /**
     * Store a newly uploaded wedding music track.
     */
    public function store(StoreWeddingTrackRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $validated = $request->validated();

        $storedPath = $request->file('audio_file')->store('music', 'public');
        $isActive = $request->boolean('is_active', false) || ! $wedding->musicTracks()->exists();

        if ($isActive) {
            WeddingTrack::where('wedding_id', $wedding->id)->update(['is_active' => false]);
        }

        $wedding->musicTracks()->create([
            'title' => $validated['title'],
            'artist' => $validated['artist'] ?? null,
            'audio_path' => '/storage/'.$storedPath,
            'is_active' => $isActive,
            'autoplay' => $request->boolean('autoplay', true),
            'volume' => (int) ($validated['volume'] ?? 55),
        ]);

        return back()->with('success', 'Wedding music track uploaded.');
    }

    /**
     * Update a wedding track's customization settings or audio file.
     */
    public function update(UpdateWeddingTrackRequest $request, WeddingTrack $track): RedirectResponse
    {
        $validated = $request->validated();
        $audioPath = $track->audio_path;

        if ($request->hasFile('audio_file')) {
            if (Str::startsWith($track->audio_path, '/storage/')) {
                Storage::disk('public')->delete(Str::after($track->audio_path, '/storage/'));
            }
            $storedPath = $request->file('audio_file')->store('music', 'public');
            $audioPath = '/storage/'.$storedPath;
        }

        $isActive = $request->has('is_active')
            ? $request->boolean('is_active')
            : $track->is_active;

        if ($isActive) {
            WeddingTrack::where('wedding_id', $track->wedding_id)
                ->where('id', '!=', $track->id)
                ->update(['is_active' => false]);
        }

        $track->update([
            'title' => $validated['title'],
            'artist' => $validated['artist'] ?? null,
            'audio_path' => $audioPath,
            'is_active' => $isActive,
            'autoplay' => $request->boolean('autoplay', $track->autoplay),
            'volume' => (int) ($validated['volume'] ?? $track->volume),
        ]);

        return back()->with('success', 'Wedding track updated.');
    }

    /**
     * Toggle or activate a track for the public invitation.
     */
    public function activate(WeddingTrack $track): RedirectResponse
    {
        if ($track->is_active) {
            $track->update(['is_active' => false]);

            return back()->with('success', 'Wedding music paused on public invitation.');
        }

        WeddingTrack::where('wedding_id', $track->wedding_id)->update(['is_active' => false]);
        $track->update(['is_active' => true]);

        return back()->with('success', 'Active wedding music updated.');
    }

    /**
     * Remove a wedding track and its uploaded local audio file.
     */
    public function destroy(WeddingTrack $track): RedirectResponse
    {
        $wasActive = $track->is_active;
        $weddingId = $track->wedding_id;

        if (Str::startsWith($track->audio_path, '/storage/')) {
            Storage::disk('public')->delete(Str::after($track->audio_path, '/storage/'));
        }

        $track->delete();

        if ($wasActive) {
            $fallback = WeddingTrack::where('wedding_id', $weddingId)->latest()->first();
            if ($fallback) {
                $fallback->update(['is_active' => true]);
            }
        }

        return back()->with('success', 'Wedding track removed.');
    }
}
