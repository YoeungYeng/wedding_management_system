<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\Rsvp;
use App\Models\Schedule;
use App\Models\Wedding;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the administration dashboard.
     */
    public function __invoke(Request $request): Response
    {
        $wedding = Wedding::current();

        // Guest statistics
        $guestCounts = [
            'total' => Guest::where('wedding_id', $wedding->id)->count(),
            'confirmed' => Guest::where('wedding_id', $wedding->id)->where('status', 'confirmed')->count(),
            'pending' => Guest::where('wedding_id', $wedding->id)->where('status', 'pending')->count(),
            'declined' => Guest::where('wedding_id', $wedding->id)->where('status', 'declined')->count(),
            'attended' => Guest::where('wedding_id', $wedding->id)->where('status', 'attended')->count(),
            'attending_pax' => (int) Rsvp::whereHas('guest', function ($q) use ($wedding) {
                $q->where('wedding_id', $wedding->id);
            })->where('attendance_status', 'confirmed')->sum('guest_count'),
        ];

        // Financial statistics (USD & KHR)
        $giftsUsd = (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount');
        $giftsKhr = (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount');

        $expensesUsd = (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount');
        $expensesKhr = (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount');

        $finance = [
            'gifts_usd' => $giftsUsd,
            'gifts_khr' => $giftsKhr,
            'expenses_usd' => $expensesUsd,
            'expenses_khr' => $expensesKhr,
            'net_usd' => $giftsUsd - $expensesUsd,
            'net_khr' => $giftsKhr - $expensesKhr,
        ];

        // Recent guests and gifts
        $recentGuests = Guest::where('wedding_id', $wedding->id)
            ->with('rsvp')
            ->latest()
            ->take(6)
            ->get();

        $recentGifts = Gift::where('wedding_id', $wedding->id)
            ->with('guest')
            ->latest('received_at')
            ->take(5)
            ->get()
            ->map(fn ($g) => [
                'id' => $g->id,
                'donor_name' => $g->resolved_donor_name,
                'amount' => (float) $g->amount,
                'currency' => $g->currency,
                'received_at' => $g->received_at->format('Y-m-d H:i'),
            ]);

        // Category breakdown for dashboard charts
        $expensesByCategory = Expense::where('wedding_id', $wedding->id)
            ->selectRaw('category, currency, SUM(amount) as total')
            ->groupBy('category', 'currency')
            ->orderByDesc('total')
            ->get()
            ->map(fn ($item) => [
                'category' => (string) $item->category,
                'currency' => (string) $item->currency,
                'total' => (float) $item->total,
            ]);

        $schedules = Schedule::where('wedding_id', $wedding->id)
            ->orderBy('sort_order')
            ->orderBy('start_time')
            ->take(5)
            ->get();

        return Inertia::render('dashboard', [
            'wedding' => $wedding,
            'guestCounts' => $guestCounts,
            'finance' => $finance,
            'expensesByCategory' => $expensesByCategory,
            'recentGuests' => $recentGuests,
            'recentGifts' => $recentGifts,
            'schedules' => $schedules,
        ]);
    }
}
