<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExpenseRequest;
use App\Http\Requests\UpdateBudgetRequest;
use App\Models\ActivityLog;
use App\Models\Expense;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * Display a listing of wedding expenses, budget limits, and payment alerts.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $query = Expense::where('wedding_id', $wedding->id);

        if ($request->filled('search')) {
            $search = (string) $request->input('search');
            $query->where(function ($q) use ($search): void {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('paid_to', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', (string) $request->input('category'));
        }

        if ($request->filled('currency')) {
            $query->where('currency', (string) $request->input('currency'));
        }

        if ($request->filled('payment_status')) {
            $query->where('payment_status', (string) $request->input('payment_status'));
        }

        $expenses = $query->latest('expense_date')->paginate(20)->withQueryString();

        $allExpenses = Expense::where('wedding_id', $wedding->id)->get();

        $totalUsd = (float) $allExpenses->where('currency', 'USD')->sum('amount');
        $totalKhr = (float) $allExpenses->where('currency', 'KHR')->sum('amount');
        $paidUsd = (float) $allExpenses->where('currency', 'USD')->sum('paid_amount');
        $paidKhr = (float) $allExpenses->where('currency', 'KHR')->sum('paid_amount');

        $totals = [
            'usd' => $totalUsd,
            'khr' => $totalKhr,
            'paid_usd' => $paidUsd,
            'paid_khr' => $paidKhr,
            'unpaid_usd' => max(0, $totalUsd - $paidUsd),
            'unpaid_khr' => max(0, $totalKhr - $paidKhr),
            'count' => $allExpenses->count(),
            'unpaid_count' => $allExpenses->whereIn('payment_status', ['unpaid', 'partial'])->count(),
        ];

        $budgetUsd = (float) $wedding->budget_usd;
        $budgetKhr = (float) $wedding->budget_khr;
        $usdPercent = $budgetUsd > 0 ? round(($totalUsd / $budgetUsd) * 100, 1) : 0.0;
        $khrPercent = $budgetKhr > 0 ? round(($totalKhr / $budgetKhr) * 100, 1) : 0.0;

        $budgetSummary = [
            'budget_usd' => $budgetUsd,
            'budget_khr' => $budgetKhr,
            'remaining_usd' => $budgetUsd > 0 ? $budgetUsd - $totalUsd : 0.0,
            'remaining_khr' => $budgetKhr > 0 ? $budgetKhr - $totalKhr : 0.0,
            'usd_percent' => $usdPercent,
            'khr_percent' => $khrPercent,
            'over_budget_usd' => $budgetUsd > 0 && $totalUsd > $budgetUsd,
            'over_budget_khr' => $budgetKhr > 0 && $totalKhr > $budgetKhr,
            'near_budget_usd' => $budgetUsd > 0 && $usdPercent >= 85 && $totalUsd <= $budgetUsd,
            'near_budget_khr' => $budgetKhr > 0 && $khrPercent >= 85 && $totalKhr <= $budgetKhr,
        ];

        $today = Carbon::today();
        $upcomingThreshold = Carbon::today()->addDays(7);

        $upcomingAlerts = $allExpenses
            ->filter(function (Expense $item) use ($upcomingThreshold): bool {
                if ($item->payment_status === 'paid' || $item->due_date === null) {
                    return false;
                }

                return $item->due_date->lte($upcomingThreshold);
            })
            ->sortBy('due_date')
            ->values()
            ->map(function (Expense $item) use ($today): array {
                $dueDate = $item->due_date;

                return [
                    'id' => $item->id,
                    'title' => $item->title,
                    'currency' => $item->currency,
                    'balance' => max(0, (float) $item->amount - (float) $item->paid_amount),
                    'due_date' => $dueDate?->format('Y-m-d'),
                    'is_overdue' => $dueDate !== null && $dueDate->lt($today),
                ];
            });

        $categories = [
            'Venue & Catering',
            'Decoration & Flowers',
            'Photography & Video',
            'Attire & Makeup',
            'Invitations & Gifts',
            'Music & Entertainment',
            'Jewelry & Rings',
            'Transportation',
            'Other',
        ];

        return Inertia::render('expenses/index', [
            'wedding' => $wedding,
            'expenses' => $expenses,
            'totals' => $totals,
            'budgetSummary' => $budgetSummary,
            'upcomingAlerts' => $upcomingAlerts,
            'categories' => $categories,
            'filters' => $request->only(['search', 'category', 'currency', 'payment_status']),
        ]);
    }

    /**
     * Store a newly created expense.
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $payload = $this->normalizePaymentFields($request->validated());

        $expense = $wedding->expenses()->create($payload);

        ActivityLog::record(
            'Expenses',
            'created',
            "Recorded expense: {$expense->title} ({$expense->currency} {$expense->amount})",
            $wedding->id,
        );

        return back()->with('success', 'Expense recorded successfully.');
    }

    /**
     * Update the specified expense.
     */
    public function update(StoreExpenseRequest $request, Expense $expense): RedirectResponse
    {
        $payload = $this->normalizePaymentFields($request->validated());
        $expense->update($payload);

        ActivityLog::record(
            'Expenses',
            'updated',
            "Updated expense: {$expense->title} ({$expense->payment_status})",
            $expense->wedding_id,
        );

        return back()->with('success', 'Expense updated successfully.');
    }

    /**
     * Update the wedding budget targets in USD and KHR.
     */
    public function updateBudget(UpdateBudgetRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();
        $validated = $request->validated();

        $wedding->update([
            'budget_usd' => $validated['budget_usd'],
            'budget_khr' => $validated['budget_khr'],
        ]);

        ActivityLog::record(
            'Budget',
            'budget_updated',
            "Updated budget limits: \${$validated['budget_usd']} USD / {$validated['budget_khr']} KHR",
            $wedding->id,
        );

        return back()->with('success', 'Wedding budget limits updated successfully.');
    }

    /**
     * Remove the specified expense.
     */
    public function destroy(Expense $expense): RedirectResponse
    {
        $title = $expense->title;
        $weddingId = $expense->wedding_id;
        $expense->delete();

        ActivityLog::record(
            'Expenses',
            'deleted',
            "Removed expense: {$title}",
            $weddingId,
        );

        return back()->with('success', 'Expense removed successfully.');
    }

    /**
     * Normalize payment status and paid amount consistently.
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    protected function normalizePaymentFields(array $validated): array
    {
        $amount = (float) $validated['amount'];
        $status = (string) ($validated['payment_status'] ?? 'paid');
        $paidAmount = isset($validated['paid_amount']) ? (float) $validated['paid_amount'] : null;

        if ($status === 'paid') {
            $paidAmount = $amount;
        } elseif ($status === 'unpaid') {
            $paidAmount = 0.0;
        } else {
            $paidAmount = max(0.0, min($amount, $paidAmount ?? 0.0));
            if ($paidAmount >= $amount) {
                $status = 'paid';
            } elseif ($paidAmount <= 0.0) {
                $status = 'unpaid';
            }
        }

        $validated['payment_status'] = $status;
        $validated['paid_amount'] = $paidAmount;

        return $validated;
    }
}
