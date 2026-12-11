<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Expense;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\ServiceBooking;
use App\Models\Wedding;
use App\Models\WeddingChecklist;
use Inertia\Inertia;
use Inertia\Response;

class ReportController extends Controller
{
    /**
     * Display wedding comprehensive reports.
     */
    public function index(): Response
    {
        $wedding = Wedding::current();

        // 1. Guest Attendance Breakdown
        $guestStats = [
            'total' => Guest::where('wedding_id', $wedding->id)->count(),
            'confirmed' => Guest::where('wedding_id', $wedding->id)->where('status', 'confirmed')->count(),
            'attended' => Guest::where('wedding_id', $wedding->id)->where('status', 'attended')->count(),
            'pending' => Guest::where('wedding_id', $wedding->id)->where('status', 'pending')->count(),
            'declined' => Guest::where('wedding_id', $wedding->id)->where('status', 'declined')->count(),
        ];

        $guests = Guest::where('wedding_id', $wedding->id)
            ->with('rsvp')
            ->orderBy('full_name')
            ->get();

        // 2. Monetary Gifts Breakdown
        $giftsUsd = (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount');
        $giftsKhr = (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount');
        $gifts = Gift::where('wedding_id', $wedding->id)->with('guest')->latest('received_at')->get();

        // 3. Expenses, Budget & Payment Status Breakdown
        $expenses = Expense::where('wedding_id', $wedding->id)->latest('expense_date')->get();
        $expensesUsd = (float) $expenses->where('currency', 'USD')->sum('amount');
        $expensesKhr = (float) $expenses->where('currency', 'KHR')->sum('amount');
        $paidUsd = (float) $expenses->where('currency', 'USD')->sum('paid_amount');
        $paidKhr = (float) $expenses->where('currency', 'KHR')->sum('paid_amount');

        $expensesByCategory = Expense::where('wedding_id', $wedding->id)
            ->selectRaw('category, currency, SUM(amount) as total')
            ->groupBy('category', 'currency')
            ->get();

        $budgetUsd = (float) $wedding->budget_usd;
        $budgetKhr = (float) $wedding->budget_khr;

        // 4. Service Bookings Breakdown
        $bookings = ServiceBooking::where('wedding_id', $wedding->id)
            ->with('servicePackage')
            ->latest('booking_date')
            ->get();

        $bookingSummary = [
            'total' => $bookings->count(),
            'pending' => $bookings->where('status', 'pending')->count(),
            'confirmed' => $bookings->where('status', 'confirmed')->count(),
            'completed' => $bookings->where('status', 'completed')->count(),
            'cancelled' => $bookings->where('status', 'cancelled')->count(),
            'committed_usd' => (float) $bookings->where('status', '!=', 'cancelled')->sum('agreed_price_usd'),
            'committed_khr' => (float) $bookings->where('status', '!=', 'cancelled')->sum('agreed_price_khr'),
        ];

        // 5. Preparation Checklist Progress
        $checklists = WeddingChecklist::where('wedding_id', $wedding->id)->get();
        $checklistSummary = [
            'total' => $checklists->count(),
            'completed' => $checklists->where('is_completed', true)->count(),
            'pending' => $checklists->where('is_completed', false)->count(),
        ];

        // 6. Recent System Usage & Activity Logs
        $activityLogs = ActivityLog::where('wedding_id', $wedding->id)
            ->with('user:id,name')
            ->latest()
            ->take(25)
            ->get();

        return Inertia::render('reports/index', [
            'wedding' => $wedding,
            'guestStats' => $guestStats,
            'guests' => $guests,
            'financialSummary' => [
                'gifts_usd' => $giftsUsd,
                'gifts_khr' => $giftsKhr,
                'expenses_usd' => $expensesUsd,
                'expenses_khr' => $expensesKhr,
                'paid_usd' => $paidUsd,
                'paid_khr' => $paidKhr,
                'unpaid_usd' => max(0, $expensesUsd - $paidUsd),
                'unpaid_khr' => max(0, $expensesKhr - $paidKhr),
                'budget_usd' => $budgetUsd,
                'budget_khr' => $budgetKhr,
                'net_usd' => $giftsUsd - $expensesUsd,
                'net_khr' => $giftsKhr - $expensesKhr,
            ],
            'gifts' => $gifts,
            'expenses' => $expenses,
            'expensesByCategory' => $expensesByCategory,
            'bookings' => $bookings,
            'bookingSummary' => $bookingSummary,
            'checklistSummary' => $checklistSummary,
            'activityLogs' => $activityLogs,
        ]);
    }
}
