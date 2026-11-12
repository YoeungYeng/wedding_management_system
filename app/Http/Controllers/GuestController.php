<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGuestRequest;
use App\Http\Requests\UpdateGuestRequest;
use App\Models\Guest;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GuestController extends Controller
{
    /**
     * Display a listing of the guests.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $query = Guest::where('wedding_id', $wedding->id)
            ->with('rsvp');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('full_name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('invitation_code', 'like', "%{$search}%");
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('relationship')) {
            $query->where('relationship', $request->input('relationship'));
        }

        $guests = $query->latest()->paginate(15)->withQueryString();

        $counts = [
            'all' => Guest::where('wedding_id', $wedding->id)->count(),
            'pending' => Guest::where('wedding_id', $wedding->id)->where('status', 'pending')->count(),
            'confirmed' => Guest::where('wedding_id', $wedding->id)->where('status', 'confirmed')->count(),
            'declined' => Guest::where('wedding_id', $wedding->id)->where('status', 'declined')->count(),
            'attended' => Guest::where('wedding_id', $wedding->id)->where('status', 'attended')->count(),
        ];

        return Inertia::render('guests/index', [
            'wedding' => $wedding,
            'guests' => $guests,
            'counts' => $counts,
            'filters' => $request->only(['search', 'status', 'relationship']),
        ]);
    }

    /**
     * Store a newly created guest in storage.
     */
    public function store(StoreGuestRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        /** @var Guest $guest */
        $guest = $wedding->guests()->create($request->validated());

        if (in_array($guest->status, ['confirmed', 'declined'], true)) {
            $guest->rsvp()->create([
                'attendance_status' => $guest->status,
                'guest_count' => $guest->status === 'confirmed' ? 1 : 0,
                'response_date' => now(),
            ]);
        }

        return back()->with('success', 'Guest created successfully.');
    }

    /**
     * Update the specified guest in storage.
     */
    public function update(UpdateGuestRequest $request, Guest $guest): RedirectResponse
    {
        $guest->update($request->validated());

        if (in_array($guest->status, ['confirmed', 'declined'], true)) {
            $guest->rsvp()->updateOrCreate(
                ['guest_id' => $guest->id],
                [
                    'attendance_status' => $guest->status,
                    'guest_count' => $guest->status === 'confirmed' ? 1 : 0,
                    'response_date' => now(),
                ]
            );
        }

        return back()->with('success', 'Guest updated successfully.');
    }

    /**
     * Remove the specified guest from storage.
     */
    public function destroy(Guest $guest): RedirectResponse
    {
        $guest->delete();

        return back()->with('success', 'Guest removed successfully.');
    }

    /**
     * Update the attendance status quickly.
     */
    public function updateStatus(Request $request, Guest $guest): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:pending,confirmed,declined,attended'],
        ]);

        $guest->update(['status' => $validated['status']]);

        if (in_array($validated['status'], ['confirmed', 'declined'], true)) {
            $guest->rsvp()->updateOrCreate(
                ['guest_id' => $guest->id],
                [
                    'attendance_status' => $validated['status'],
                    'guest_count' => $validated['status'] === 'confirmed' ? 1 : 0,
                    'response_date' => now(),
                ]
            );
        }

        return back()->with('success', 'Status updated.');
    }
}
