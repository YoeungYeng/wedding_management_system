<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServiceBookingRequest;
use App\Models\ActivityLog;
use App\Models\ServiceBooking;
use App\Models\ServicePackage;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ServiceBookingController extends Controller
{
    /**
     * Store a newly submitted service package booking request.
     */
    public function store(StoreServiceBookingRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $validated = $request->validated();

        $booking = $wedding->serviceBookings()->create([
            'service_package_id' => $validated['service_package_id'],
            'booking_date' => $validated['booking_date'],
            'status' => $validated['status'] ?? 'pending',
            'agreed_price_usd' => $validated['agreed_price_usd'],
            'agreed_price_khr' => $validated['agreed_price_khr'],
            'notes' => $validated['notes'] ?? null,
            'booked_by' => $request->user()?->id,
        ]);

        $package = ServicePackage::find($validated['service_package_id']);
        $packageLabel = $package ? $package->name : '#'.$validated['service_package_id'];

        ActivityLog::record(
            'Bookings',
            'booked',
            "Booked service package \"{$packageLabel}\" for {$booking->booking_date->format('Y-m-d')}",
            $wedding->id,
        );

        return back()->with('success', 'Service booking request submitted successfully.');
    }

    /**
     * Update booking status (pending, confirmed, completed, cancelled).
     */
    public function updateStatus(Request $request, ServiceBooking $booking): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['pending', 'confirmed', 'completed', 'cancelled'])],
        ]);

        $newStatus = (string) $validated['status'];

        if (in_array($newStatus, ['pending', 'confirmed', 'completed'], true)) {
            $conflictExists = ServiceBooking::where('wedding_id', $booking->wedding_id)
                ->where('service_package_id', $booking->service_package_id)
                ->whereDate('booking_date', $booking->booking_date)
                ->whereIn('status', ['pending', 'confirmed', 'completed'])
                ->where('id', '!=', $booking->id)
                ->exists();

            if ($conflictExists) {
                return back()->withErrors([
                    'status' => 'Cannot reactivate booking because this package is already booked on the same date.',
                ]);
            }
        }

        $booking->update(['status' => $newStatus]);
        $booking->loadMissing('servicePackage');

        ActivityLog::record(
            'Bookings',
            'updated',
            'Updated booking status for "'.($booking->servicePackage?->name ?? 'Service')."\" to {$newStatus}",
            $booking->wedding_id,
        );

        return back()->with('success', 'Booking status updated successfully.');
    }

    /**
     * Remove a service booking.
     */
    public function destroy(ServiceBooking $booking): RedirectResponse
    {
        $booking->loadMissing('servicePackage');
        $label = $booking->servicePackage?->name ?? 'Service Booking';
        $weddingId = $booking->wedding_id;
        $booking->delete();

        ActivityLog::record(
            'Bookings',
            'deleted',
            "Removed booking for \"{$label}\"",
            $weddingId,
        );

        return back()->with('success', 'Service booking removed.');
    }
}
