<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateWeddingRequest;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class WeddingController extends Controller
{
    /**
     * Show the form for editing the wedding information.
     */
    public function edit(): Response
    {
        $wedding = Wedding::current();

        return Inertia::render('wedding/edit', [
            'wedding' => $wedding,
        ]);
    }

    /**
     * Update the wedding record.
     */
    public function update(UpdateWeddingRequest $request, Wedding $wedding): RedirectResponse
    {
        $validated = $request->safe()->except(['banner_file', 'remove_banner']);

        if ($request->boolean('remove_banner')) {
            if ($wedding->banner_image && Str::startsWith($wedding->banner_image, '/storage/')) {
                Storage::disk('public')->delete(Str::after($wedding->banner_image, '/storage/'));
            }
            $validated['banner_image'] = null;
        }

        if ($request->hasFile('banner_file')) {
            if ($wedding->banner_image && Str::startsWith($wedding->banner_image, '/storage/')) {
                Storage::disk('public')->delete(Str::after($wedding->banner_image, '/storage/'));
            }
            $storedPath = $request->file('banner_file')->store('banners', 'public');
            $validated['banner_image'] = '/storage/'.$storedPath;
        }

        $wedding->update($validated);

        return back()->with('success', 'Wedding details updated successfully.');
    }
}
