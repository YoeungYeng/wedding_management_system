<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateWeddingRequest;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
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
        $wedding->update($request->validated());

        return back()->with('success', 'Wedding details updated successfully.');
    }
}
