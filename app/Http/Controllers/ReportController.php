<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\Wedding;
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

        // 3. Expenses Breakdown
        $expensesUsd = (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount');
        $expensesKhr = (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount');
        $expenses = Expense::where('wedding_id', $wedding->id)->latest('expense_date')->get();

        // Category breakdown
        $expensesByCategory = Expense::where('wedding_id', $wedding->id)
            ->selectRaw('category, currency, SUM(amount) as total')
            ->groupBy('category', 'currency')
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
                'net_usd' => $giftsUsd - $expensesUsd,
                'net_khr' => $giftsKhr - $expensesKhr,
            ],
            'gifts' => $gifts,
            'expenses' => $expenses,
            'expensesByCategory' => $expensesByCategory,
        ]);
    }
}
