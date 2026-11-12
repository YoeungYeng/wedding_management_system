<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreExpenseRequest;
use App\Models\Expense;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExpenseController extends Controller
{
    /**
     * Display a listing of wedding expenses.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $query = Expense::where('wedding_id', $wedding->id);

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('paid_to', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($request->filled('category')) {
            $query->where('category', $request->input('category'));
        }

        if ($request->filled('currency')) {
            $query->where('currency', $request->input('currency'));
        }

        $expenses = $query->latest('expense_date')->paginate(20)->withQueryString();

        $totals = [
            'usd' => (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount'),
            'khr' => (float) Expense::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount'),
            'count' => Expense::where('wedding_id', $wedding->id)->count(),
        ];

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
            'categories' => $categories,
            'filters' => $request->only(['search', 'category', 'currency']),
        ]);
    }

    /**
     * Store a newly created expense.
     */
    public function store(StoreExpenseRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        $wedding->expenses()->create($request->validated());

        return back()->with('success', 'Expense recorded successfully.');
    }

    /**
     * Update the specified expense.
     */
    public function update(StoreExpenseRequest $request, Expense $expense): RedirectResponse
    {
        $expense->update($request->validated());

        return back()->with('success', 'Expense updated successfully.');
    }

    /**
     * Remove the specified expense.
     */
    public function destroy(Expense $expense): RedirectResponse
    {
        $expense->delete();

        return back()->with('success', 'Expense removed successfully.');
    }
}
