<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGalleryRequest;
use App\Models\Gallery;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class GalleryController extends Controller
{
    /**
     * Display wedding photo gallery.
     */
    public function index(): Response
    {
        $wedding = Wedding::current();

        $photos = Gallery::where('wedding_id', $wedding->id)
            ->orderBy('sort_order')
            ->latest()
            ->get();

        return Inertia::render('gallery/index', [
            'wedding' => $wedding,
            'photos' => $photos,
        ]);
    }

    /**
     * Store a newly added photo (from local upload or external URL).
     */
    public function store(StoreGalleryRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $validated = $request->validated();

        $imagePath = (string) ($validated['image_path'] ?? '');
        if ($request->hasFile('image')) {
            $storedPath = $request->file('image')->store('gallery', 'public');
            $imagePath = '/storage/'.$storedPath;
        }

        $wedding->galleries()->create([
            'image_path' => $imagePath,
            'caption' => $validated['caption'] ?? null,
            'is_approved' => $request->boolean('is_approved', true),
            'sort_order' => $validated['sort_order'] ?? 0,
        ]);

        return back()->with('success', 'Photo added to gallery.');
    }

    /**
     * Toggle approval status for public display.
     */
    public function toggleApproval(Gallery $gallery): RedirectResponse
    {
        $gallery->update([
            'is_approved' => ! $gallery->is_approved,
        ]);

        return back()->with('success', 'Photo status updated.');
    }

    /**
     * Remove the photo and any locally uploaded file.
     */
    public function destroy(Gallery $gallery): RedirectResponse
    {
        if (Str::startsWith($gallery->image_path, '/storage/')) {
            $relativePath = Str::after($gallery->image_path, '/storage/');
            Storage::disk('public')->delete($relativePath);
        }

        $gallery->delete();

        return back()->with('success', 'Photo removed.');
    }
}
