<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreGiftRequest;
use App\Models\Gift;
use App\Models\Guest;
use App\Models\Wedding;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class GiftController extends Controller
{
    /**
     * Display a listing of gifts.
     */
    public function index(Request $request): Response
    {
        $wedding = Wedding::current();

        $query = Gift::where('wedding_id', $wedding->id)->with('guest');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('donor_name', 'like', "%{$search}%")
                    ->orWhereHas('guest', function ($gq) use ($search) {
                        $gq->where('full_name', 'like', "%{$search}%");
                    });
            });
        }

        if ($request->filled('currency')) {
            $query->where('currency', $request->input('currency'));
        }

        $gifts = $query->latest('received_at')->paginate(20)->withQueryString();

        $totals = [
            'usd' => (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'USD')->sum('amount'),
            'khr' => (float) Gift::where('wedding_id', $wedding->id)->where('currency', 'KHR')->sum('amount'),
            'count' => Gift::where('wedding_id', $wedding->id)->count(),
        ];

        $guests = Guest::where('wedding_id', $wedding->id)->orderBy('full_name')->select('id', 'full_name')->get();

        return Inertia::render('gifts/index', [
            'wedding' => $wedding,
            'gifts' => $gifts,
            'totals' => $totals,
            'guests' => $guests,
            'filters' => $request->only(['search', 'currency']),
        ]);
    }

    /**
     * Store a newly created gift.
     */
    public function store(StoreGiftRequest $request): RedirectResponse
    {
        $wedding = Wedding::current();

        $wedding->gifts()->create($request->validated());

        return back()->with('success', 'Monetary gift recorded successfully.');
    }

    /**
     * Update the specified gift.
     */
    public function update(StoreGiftRequest $request, Gift $gift): RedirectResponse
    {
        $gift->update($request->validated());

        return back()->with('success', 'Gift record updated successfully.');
    }

    /**
     * Remove the specified gift.
     */
    public function destroy(Gift $gift): RedirectResponse
    {
        $gift->delete();

        return back()->with('success', 'Gift record removed successfully.');
    }
}
