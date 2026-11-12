<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGalleryRequest;
use App\Models\Gallery;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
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
     * Store a newly added photo.
     */
    public function store(StoreGalleryRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        $wedding->galleries()->create(array_merge(
            $request->validated(),
            ['is_approved' => $request->boolean('is_approved', true)]
        ));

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
     * Remove the photo.
     */
    public function destroy(Gallery $gallery): RedirectResponse
    {
        $gallery->delete();

        return back()->with('success', 'Photo removed.');
    }
}
