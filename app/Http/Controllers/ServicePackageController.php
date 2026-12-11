<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreServicePackageRequest;
use App\Models\ActivityLog;
use App\Models\ServiceBooking;
use App\Models\ServicePackage;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ServicePackageController extends Controller
{
    /**
     * Display service packages catalog and wedding service bookings.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $packagesQuery = ServicePackage::query();

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $packagesQuery->where(function ($query) use ($search): void {
                $query->where('name', 'like', "%{$search}%")
                    ->orWhere('khmer_name', 'like', "%{$search}%")
                    ->orWhere('provider_name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $packagesQuery->where('category', (string) $request->input('category'));
        }

        $packages = $packagesQuery
            ->orderByDesc('is_featured')
            ->orderBy('category')
            ->orderBy('price_usd')
            ->get();

        $bookings = ServiceBooking::where('wedding_id', $wedding->id)
            ->with(['servicePackage', 'booker'])
            ->latest('booking_date')
            ->latest()
            ->get();

        $bookingStats = [
            'total' => $bookings->count(),
            'pending' => $bookings->where('status', 'pending')->count(),
            'confirmed' => $bookings->where('status', 'confirmed')->count(),
            'completed' => $bookings->where('status', 'completed')->count(),
            'cancelled' => $bookings->where('status', 'cancelled')->count(),
            'total_usd' => (float) $bookings->where('status', '!=', 'cancelled')->sum('agreed_price_usd'),
            'total_khr' => (float) $bookings->where('status', '!=', 'cancelled')->sum('agreed_price_khr'),
        ];

        $categories = [
            'Venue & Catering',
            'Decoration & Flowers',
            'Photography & Video',
            'Attire & Makeup',
            'Music & Entertainment',
            'Other',
        ];

        return Inertia::render('services/index', [
            'wedding' => $wedding,
            'packages' => $packages,
            'bookings' => $bookings,
            'bookingStats' => $bookingStats,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category']),
        ]);
    }

    /**
     * Store a newly created service package.
     */
    public function store(StoreServicePackageRequest $request): RedirectResponse
    {
        $package = ServicePackage::create($request->validated());

        ActivityLog::record(
            'Services',
            'created',
            "Created service package: {$package->name} ({$package->provider_name})",
        );

        return back()->with('success', 'Service package created successfully.');
    }

    /**
     * Update the specified service package.
     */
    public function update(StoreServicePackageRequest $request, ServicePackage $servicePackage): RedirectResponse
    {
        $servicePackage->update($request->validated());

        ActivityLog::record(
            'Services',
            'updated',
            "Updated service package: {$servicePackage->name}",
        );

        return back()->with('success', 'Service package updated successfully.');
    }

    /**
     * Remove the specified service package.
     */
    public function destroy(ServicePackage $servicePackage): RedirectResponse
    {
        $name = $servicePackage->name;
        $servicePackage->delete();

        ActivityLog::record(
            'Services',
            'deleted',
            "Deleted service package: {$name}",
        );

        return back()->with('success', 'Service package removed.');
    }
}
