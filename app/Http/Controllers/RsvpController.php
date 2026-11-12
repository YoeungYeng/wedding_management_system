<?php

namespace App\Http\Controllers;

use App\Http\Requests\PublicRsvpRequest;
use App\Models\Guest;
use App\Models\Rsvp;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RsvpController extends Controller
{
    /**
     * Admin view of all RSVPs.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $rsvps = Rsvp::whereHas('guest', function ($q) use ($wedding) {
            $q->where('wedding_id', $wedding->id);
        })
            ->with('guest')
            ->latest('response_date')
            ->paginate(20);

        return Inertia::render('rsvps/index', [
            'wedding' => $wedding,
            'rsvps' => $rsvps,
        ]);
    }

    /**
     * Public submission of RSVP.
     */
    public function storePublic(PublicRsvpRequest $request, ?Wedding $wedding = null): RedirectResponse
    {
        $wedding = $wedding ?? Wedding::current();
        $validated = $request->validated();

        // Find existing guest by invitation_code, or phone, or full_name
        $guest = null;
        if (! empty($validated['invitation_code'])) {
            $guest = Guest::where('wedding_id', $wedding->id)
                ->where('invitation_code', strtoupper($validated['invitation_code']))
                ->first();
        }

        if (! $guest && ! empty($validated['phone'])) {
            $guest = Guest::where('wedding_id', $wedding->id)
                ->where('phone', $validated['phone'])
                ->first();
        }

        if (! $guest) {
            $guest = Guest::where('wedding_id', $wedding->id)
                ->where('full_name', $validated['full_name'])
                ->first();
        }

        // If not found, create new guest record for this RSVP
        if (! $guest) {
            $guest = Guest::create([
                'wedding_id' => $wedding->id,
                'full_name' => $validated['full_name'],
                'phone' => $validated['phone'] ?? null,
                'relationship' => 'Guest',
                'status' => $validated['attendance_status'],
            ]);
        } else {
            // Update guest details if provided
            $guest->update([
                'status' => $validated['attendance_status'],
                'phone' => $validated['phone'] ?? $guest->phone,
            ]);
        }

        // Create or update RSVP record
        Rsvp::updateOrCreate(
            ['guest_id' => $guest->id],
            [
                'attendance_status' => $validated['attendance_status'],
                'guest_count' => $validated['attendance_status'] === 'confirmed' ? (int) $validated['guest_count'] : 0,
                'wishes' => $validated['wishes'] ?? null,
                'response_date' => now(),
                'ip_address' => $request->ip(),
            ]
        );

        $msg = $validated['attendance_status'] === 'confirmed'
            ? 'អរគុណច្រើនសម្រាប់ការបញ្ជាក់ការចូលរួម! យើងរង់ចាំទទួលស្វាគមន៍លោកអ្នកដោយក្តីរីករាយ។ (Thank you! Your RSVP attendance has been confirmed.)'
            : 'អរគុណសម្រាប់ការជូនដំណឹង! សង្ឃឹមថានឹងមានឱកាសជួបគ្នានៅពេលក្រោយ។ (Thank you for letting us know!)';

        return back()->with('success', $msg);
    }
}
